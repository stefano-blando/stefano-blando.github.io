---
title: Topologia di rete e machine learning per il rischio sistemico
date: '2026-01-10'
category: research
summary: >-
  Progetto di machine learning finanziario che combina reti di correlazione dinamiche, graph neural
  networks e trading backtest per individuare il rischio sistemico nei mercati azionari
  statunitensi.
tags:
  - Research
  - Systemic Risk
  - Graph Neural Networks
  - Algo Trading
  - Network Science
  - Financial Markets
links:
  - icon: brands/github
    name: Code
    url: https://github.com/stefano-blando/systemic-risk-prediction
  - icon: hero/document-text
    name: Paper
    url: /publications/network-crash-prediction/
---

Questo progetto corrisponde alla mia tesi CESMA sulla **previsione del rischio sistemico nei mercati azionari statunitensi**. La domanda di fondo e semplice ma importante: la topologia di rete puo dire qualcosa di utile sullo stress di mercato prima degli indicatori standard?

Usando dati giornalieri di **210 componenti dell'S&P 500 (2013-2025)**, il progetto combina reti di correlazione dinamiche con modelli di machine learning che vanno dal gradient boosting alle **Graph Neural Networks** come **GraphSAGE** e **GAT**. L'obiettivo non e solo l'accuratezza di classificazione, ma l'utilita economica sotto vincoli realistici di validazione e backtesting.

Il risultato piu interessante e che i segnali derivati dalla rete sembrano contenere vera informazione di early warning, soprattutto attorno a stati di mercato severi e strutturalmente fragili. Nelle configurazioni migliori, il framework migliora sia il timing sia la performance di trading rispetto a baseline piu semplici.

<div data-widget="crash-network" data-src="/data/networks.json"></div>
<p class="figure-caption">La rete di correlazione mese per mese. 186 titoli S&P 500 (rendimenti giornalieri Yahoo Finance del progetto di tesi, 2015–2024, un periodo più breve del campione della tesi; titoli con almeno il 95% dei giorni di borsa), collocati una volta sola in base a come si muovono insieme nel decennio, così che i settori formano dei vicinati. Ogni mese mostra la rete costruita nella tesi (correlazioni a 60 giorni, un legame dove |ρ| > 0,3) attraverso i tre legami più forti di ogni titolo; la nuvola si contrae quando la rete si infittisce. Sotto, la quota di coppie collegate in ogni mese: il mese mediano ne collega il 43%, settembre 2015 il 95%, marzo e aprile 2020 il 97%. Trascina lungo le barre o il cursore per muoverti nel tempo; passa su un titolo per vederne il nome.</p>

Questo progetto e affiancato dalla relativa pagina tesi, dove lo stesso lavoro e presentato come publication entry.
