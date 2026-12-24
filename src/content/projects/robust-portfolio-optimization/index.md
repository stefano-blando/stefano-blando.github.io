---
title: Robust Portfolio Optimization under Systematic Market Disruptions (PFSE)
date: '2026-03-06'
category: research
summary: >-
  PFSE runs the robust step of MCD in factor space: a 25% breakdown point in about a tenth of MCD's
  computation time. Out-of-sample Sharpe 1.87 against 1.63 for the sample covariance on the S&P 500
  (2015–2025). Submitted to Computational Economics.
tags:
  - Research
  - Quantitative Finance
  - Robust Statistics
  - Portfolio Optimization
  - Factor Models
  - Covariance Estimation
  - Computational Economics
links:
  - icon: brands/github
    name: Code
    url: https://github.com/stefano-blando/robust-portfolio-optimization
  - icon: hero/play-circle
    name: Interactive Explorer
    url: /projects/robust-portfolio-optimization/#interactive-explorer
  - icon: hero/document-text
    name: Paper
    url: /publications/robust-port-opt/
---

This project introduces the **Parallel Factor Space Estimator (PFSE)**, a hybrid framework for robust covariance estimation that resolves a fundamental trade-off in institutional portfolio management: traditional robust estimators (MCD, Tyler) offer strong statistical guarantees but are computationally infeasible for daily rebalancing of 100+ assets, while efficient methods (Ledoit-Wolf, sample covariance) have zero breakdown point against systematic contamination.

PFSE exploits a structural insight: during systematic market disruptions — flash crashes, monetary policy shocks, crisis contagion — extreme movements propagate through **common factors**, not idiosyncratic components. By concentrating robust estimation in reduced k-dimensional factor space (k=5 versus p=100–500), PFSE inherits the 25% breakdown point of MCD in **about a tenth of its computation time**.

*Work with Alessio Farcomeni (University of Roma Tor Vergata). Submitted to Computational Economics (Springer), March 2026.*

## Key Results

From the submitted paper:

- **Computation (100 assets, 2,500 days):** 2.9 s against 28.5 s for MCD, about a tenth of the time; condition number 324 against 5,248.
- **Simulation (minimum variance, row-wise contamination):** the sample covariance loses 31% of its Sharpe ratio between 0% and 10% contamination (0.192 to 0.132); PFSE stays between 0.167 and 0.179 and overtakes it from about 5%.
- **S&P 500 backtest (2015–2025, minimum variance):** Sharpe 1.87 against 1.63 for the sample covariance and 1.61 for equal weight; 2.54 against 2.22 during the COVID-19 crash; turnover 42% lower (18.3% against 31.6% a year).
- **Five stress scenarios:** the highest Sharpe ratio in four of five; 0.22 under the regime-based scenario, where equal weight and the sample-covariance maximum-Sharpe portfolio turn negative.

## Interactive explorer

<div data-widget="pfse"></div>
<p class="figure-caption">Why the covariance estimator matters. Two assets, 240 simulated days with correlation 0.65. Raise the share of days hit by a disruption, or drag the disrupted cluster: the sample covariance (dashed) follows every outlying day and its correlation collapses, while the robust fit (solid: minimum covariance determinant on 75% of the days, hence a 25% breakdown point, the guarantee PFSE keeps while doing the robust step in factor space) stays with the ordinary days and flags the rest. Everything is computed live in the page; no result of the paper is plotted.</p>
