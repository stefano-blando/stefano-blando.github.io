---
title: RiskSentinel - Agentic Systemic Risk Simulator
date: '2026-03-15'
category: competition
summary: >-
  Multi-agent systemic risk simulator for financial contagion analysis on 210 S&P 500 stocks, built
  for Microsoft AI Dev Days Hackathon 2026 and deployed as an interactive Streamlit app.
tags:
  - Hackathon
  - Multi-Agent Systems
  - Financial AI
  - Systemic Risk
  - Network Science
  - Azure OpenAI
  - Streamlit
  - Microsoft Agent Framework
links:
  - icon: brands/github
    name: Code
    url: https://github.com/stefano-blando/risk-sentinel
  - icon: hero/play-circle
    name: App
    url: https://risk-sentinel-stefanoblando.streamlit.app/
---

RiskSentinel is an **agentic systemic risk simulator** built around a question I find both practical and conceptually interesting: if a large financial node is hit by a shock, how can we make the propagation of that stress visible, comparable, and explainable in real time?

Built for the **Microsoft AI Dev Days Hackathon 2026**, the project combines three contagion models, topology-aware analytics, and a bounded multi-agent workflow on top of research-grade market network data. The purpose is not only to simulate cascades, but to make them easier to inspect through natural-language interaction, interactive visualization, and model comparison.

What makes the project work is the combination of several layers that are often separated: a proper network simulation engine, an interface that makes the results explorable, and an agentic layer that helps interpret what is happening without pretending to replace the underlying quantitative machinery.

The result is a practical prototype for **systemic risk monitoring**, sitting between quantitative finance, complex systems, and AI-assisted decision support.

<div data-widget="contagion" data-src="/data/networks-shock.json"></div>
<p class="figure-caption">RiskSentinel's DebtRank cascade on the real stock network. Each dot is one of 186 S&P 500 stocks, placed by how it co-moved with the others over 2015–2024; two stocks are linked when their 60-day correlation exceeds 0.3 in absolute value, as in the app. Click a stock to shock it: stress spreads in waves, and each stressed stock passes on a share of its stress, weighted by correlation, once. On all three dates the shock ends up reaching every stock; what changes is how. In November 2017 (12% of pairs linked) a shock to JPMorgan reaches 40 stocks directly and the rest through two more waves; in March 2020 (97% linked) the first wave alone reaches 184 of the 185. An illustration of the mechanism on real correlations, not a forecast.</p>

You can explore the project here:
* **[Repository](https://github.com/stefano-blando/risk-sentinel)**
* **[App](https://risk-sentinel-stefanoblando.streamlit.app/)**
