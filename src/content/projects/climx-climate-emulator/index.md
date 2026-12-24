---
title: ClimX - Emulating Climate Extremes
date: '2026-12-15'
category: competition
summary: >-
  A statistical emulator of the NorESM2-MM climate model that generates daily temperature and
  precipitation for an unseen emissions scenario from its forcings alone. First of 27 on the ClimX
  uncertainty-quantification track, 27th of 475 on the main track.
tags:
  - Climate Emulation
  - Climate Extremes
  - Uncertainty Quantification
  - Quantile Regression
  - Kaggle
  - Python
feature: climx-globe
links:
  - icon: brands/github
    name: Code
    url: https://github.com/stefano-blando/climx-repro
  - icon: hero/trophy
    name: Competition
    url: https://www.kaggle.com/competitions/climx-main-track
---

**ClimX** (Kaggle, organised by the Image Processing Lab of the University of Valencia) asked for an emulator of NorESM2-MM, an Earth-system model. Given only the greenhouse-gas and aerosol forcings of the SSP2-4.5 scenario, the emulator had to produce daily maps of mean, maximum and minimum temperature and of precipitation for 2015–2100 on the model's native grid (192 × 288). The maps are scored through 15 ETCCDI indices of climate extremes (hottest day, frost days, warm spells, wettest five days and others), region by region. A second track scores the spread of the emulator's ensemble through the CRPS of its quantiles.

<div data-widget="climx-dial" data-src="/data/climx-dial.json"></div>
<p class="figure-caption">Each dot is one simulated year of the training runs, at its global-mean warming relative to 1850–1900. For the chosen year of SSP2-4.5, the highlighted dots are the 240 years the emulator draws, matched on the warming their forcings predict and brighter the closer the match; their daily weather becomes the 240 realisations. Data: NorESM2-MM, CMIP6, via ClimX; annual global means only.</p>

The emulator has no neural network. It works in three steps:

* **Warming.** A response to greenhouse-gas forcing on two timescales (6 and 20 years) predicts the global-mean temperature of each year.
* **Local distributions.** For every grid cell, season and variable, 27 quantiles of the daily distribution are regressed on the forcing, with the training years weighted by how close their warming is to the target.
* **Real weather.** Each target year draws 240 simulated years from the training scenarios at a similar warming level and maps their daily weather onto the predicted distributions, so heat waves, dry spells and the links between variables come from the climate model itself. The indices are computed on each of the 240 realisations and then averaged.

The model is fitted only on the organisers' data and trains in about a minute on 32 CPU cores. The released code reproduces both final submissions bit for bit. Its core builds on a public Apache-2.0 notebook from the competition (*climx-sota-main-track*, by maverickss26).

**Result:** first of 27 on the uncertainty-quantification track (CRPS nNSE 0.54325) and 27th of 475 on the main track (nNSE 0.10707).
