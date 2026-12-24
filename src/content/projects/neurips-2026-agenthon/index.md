---
title: NeurIPS 2026 Agenthon - Verifiable AI for Quantitative Finance
date: '2026-08-15'
category: competition
summary: >-
  Four agent systems for the NeurIPS 2026 Agenthon (QFBench 2.0): a self-verifying coding agent, a
  probabilistic forecaster that turns macro text into views by entropy pooling, a native Rust rebuild of
  the ABIDES market simulator, and an evidence-grounded predictor with checked citations.
tags:
  - Multi-Agent Systems
  - Quantitative Finance
  - Agentic AI
  - Market Simulation
  - Time-Series Forecasting
  - Verifiable AI
  - Python
  - Rust
  - Docker
links: []
---

The **NeurIPS 2026 Agenthon** (QFBench 2.0, organised by the Society of Quantitative Analysts and CEWIT, Stony Brook University) asked whether AI agents can do quantitative-finance work that is checked, not just plausible. Every entry ran as a sealed Docker image and had to pass admissibility gates (integrity, schema, data cutoff, domain checks) before it was scored.

I built one system for each of the four tracks:

* **Coding.** An LLM coding agent that writes quantitative-finance code, runs it in the sandbox and repairs it in a verifier loop until the outputs pass the task's checks.
* **Forecasting.** A probabilistic forecaster for rates, FX and macro panels: an econometric engine and a Monte Carlo simulator give the prior, and macro news plus the event calendar (FOMC, ECB) become views blended in by Meucci's entropy pooling. Scored by CRPS, a variogram term for the joint distribution and a tail penalty; validated on a historical backtest of 13,754 forecast cards (2006–2026).
* **Simulation.** A native Rust rewrite of the ABIDES discrete-event market simulator (exchange, order book, latency model), required to reproduce the reference simulator on a semantic regression suite and to keep its stylized facts before speed counts.
* **Explainability.** A predictor for tabular financial questions that must cite a frozen evidence corpus for every claim: retrieval, span alignment and guardrails, run deterministically so that each claim points to a passage that supports it.

The main lessons concern validation: a self-built backtest can disagree with the host's own task construction, and end-to-end container time, not inner-loop speed, decides a simulation benchmark.
