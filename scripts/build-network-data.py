"""Correlation networks for the RiskSentinel and network-crash widgets.

Reads the thesis-era daily log returns (Yahoo Finance, 211 S&P 500 stocks, 2015-2024) in place
and the sector map from RiskSentinel, and writes only derived statistics, never prices:

- a fixed 2-D layout: classical MDS on the full-period correlation distance sqrt(2(1 - rho)),
  so stocks that move together sit together;
- for every month end, the network RiskSentinel builds (60-day window, |rho| > 0.3): its density,
  mean |rho| on edges, and each stock's four strongest links (for drawing);
- for three dates, every pair's |rho| (upper triangle, hex), for the click-to-shock cascade.

Writes public/data/networks.json (layout + months) and networks-shock.json (the three full networks).
Run: uv run --no-project --with pandas --with pyarrow --with numpy python scripts/build-network-data.py
"""

import json
from pathlib import Path

import numpy as np
import pandas as pd

RETURNS = Path(
    "/home/stefano/Scrivania/PHD/research/active/topological-systemic-risk/data/processed/returns_log.parquet"
)
SECTORS = Path(
    "/home/stefano/Scrivania/SIDE-QUESTS/archive/microsoft-ai-dev-agents/data/processed_extended_20260228/sector_mapping.parquet"
)
OUT = Path(__file__).resolve().parent.parent / "public" / "data" / "networks.json"
SHOCK_OUT = OUT.with_name("networks-shock.json")
WINDOW, THRESHOLD, TOP_K = 60, 0.3, 3
SHOCK_DATES = ["2017-11-30", "2020-03-31", "2022-09-30"]


def main() -> None:
    r = pd.read_parquet(RETURNS).sort_index()
    sec = pd.read_parquet(SECTORS).set_index("Ticker")["Sector"]
    tickers = [t for t in r.columns if t in sec.index and r[t].notna().mean() > 0.95]
    r = r[tickers]
    sectors = sorted(sec[tickers].unique())

    # layout from the whole decade
    c = r.corr().to_numpy()
    d2 = 2.0 * (1.0 - c)
    n = len(tickers)
    j = np.eye(n) - np.ones((n, n)) / n
    b = -0.5 * j @ d2 @ j
    w, v = np.linalg.eigh(b)
    xy = v[:, -2:][:, ::-1] * np.sqrt(np.maximum(w[-2:][::-1], 0))
    xy = (xy - xy.min(0)) / (xy.max(0) - xy.min(0))

    month_ends = r.groupby(r.index.to_period("M")).apply(lambda g: g.index.max())
    snaps, shocks = [], {}
    for end in month_ends:
        win = r.loc[:end].tail(WINDOW)
        if len(win) < WINDOW:
            continue
        cm = win.corr().to_numpy().copy()
        np.fill_diagonal(cm, 0.0)
        a = np.abs(np.nan_to_num(cm))
        mask = a > THRESHOLD
        iu = np.triu_indices(n, 1)
        edges = mask[iu].sum()
        density = edges / len(iu[0])
        mean_w = float(a[iu][mask[iu]].mean()) if edges else 0.0
        top = np.argsort(-a, axis=1)[:, :TOP_K]
        snaps.append({"d": end.strftime("%Y-%m"), "density": round(float(density), 4), "w": round(mean_w, 3),
                      "top": top_links(a, top)})
        key = end.strftime("%Y-%m-%d")
        for want in SHOCK_DATES:
            if key[:7] == want[:7]:
                # the upper triangle, row by row, 100|rho| as two hex digits per pair
                tri = np.round(a[iu] * 100).astype(int)
                shocks[want[:7]] = {"tri": "".join(f"{v:02x}" for v in tri), "density": round(float(density), 4)}

    out = {
        "source": "Daily log returns of 211 S&P 500 stocks, 2015-2024 (Yahoo Finance, thesis data); 60-day rolling "
                  "correlation, edge where |rho| > 0.3, as in RiskSentinel. Derived statistics only.",
        "tickers": tickers,
        "sector": [sectors.index(sec[t]) for t in tickers],
        "sectors": sectors,
        "xy": np.round(xy, 4).ravel().tolist(),
        "snaps": snaps,
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(out, separators=(",", ":")))
    SHOCK_OUT.write_text(json.dumps({k: out[k] for k in ("source", "tickers", "sector", "sectors", "xy")} | {"shocks": shocks}, separators=(",", ":")))
    for f in (OUT, SHOCK_OUT):
        print(f"{f}: {f.stat().st_size / 1024:.0f} KiB")
    print(f"{len(snaps)} months, {n} stocks, shock dates {list(shocks)}")
    for s in snaps:
        if s["d"] in ("2017-11", "2020-03", "2022-09", "2019-12", "2024-12"):
            print(s["d"], s["density"], s["w"])


def top_links(a: np.ndarray, top: np.ndarray) -> str:
    """Each stock's strongest links above the threshold, de-duplicated, as hex (i, j, 100|rho|), 2 digits each."""
    seen, flat = set(), []
    for i in range(a.shape[0]):
        for k in top[i]:
            if a[i, k] <= THRESHOLD:
                continue
            e = (min(i, int(k)), max(i, int(k)))
            if e in seen:
                continue
            seen.add(e)
            flat.append(f"{e[0]:02x}{e[1]:02x}{int(round(a[i, k] * 100)):02x}")
    return "".join(flat)


if __name__ == "__main__":
    main()
