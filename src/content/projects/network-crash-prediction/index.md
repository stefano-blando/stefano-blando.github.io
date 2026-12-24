---
title: Network Topology and Machine Learning for Systemic Risk
date: '2026-01-10'
category: research
summary: >-
  Financial machine learning project combining dynamic correlation networks, graph neural networks,
  and trading backtests to detect systemic risk in U.S. equity markets.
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

This project corresponds to my CESMA thesis on **systemic risk prediction in U.S. equity markets**. The underlying question is simple but important: can network topology say something useful about market stress before standard indicators do?

Using daily data from **210 S&P 500 constituents (2013-2025)**, the project combines dynamic correlation networks with machine learning models ranging from gradient boosting to **Graph Neural Networks** such as **GraphSAGE** and **GAT**. The goal is not just classification accuracy, but economic usefulness under realistic validation and backtesting constraints.

The most interesting result is that network-derived signals appear to carry genuine early-warning information, especially around severe and structurally fragile market states. In the strongest configurations, the framework improves both timing and trading performance relative to simpler baselines.

<div data-widget="crash-network" data-src="/data/networks.json"></div>
<p class="figure-caption">The correlation network month by month. 186 S&P 500 stocks (daily Yahoo Finance returns from the thesis project, 2015–2024, a shorter span than the thesis sample; stocks with at least 95% of trading days), placed once by how they co-move over the decade, so sectors form neighbourhoods. Each month shows the network the thesis builds (60-day correlations, a link where |ρ| > 0.3) through each stock's three strongest links; the cloud contracts as the network densifies. Below, the share of linked pairs in every month: the median month links 43% of pairs, September 2015 95%, March and April 2020 97%. Drag along the bars or the slider to move in time; hover a stock for its name.</p>

This project is paired with the related thesis page, where the same work is presented as a publication entry.
