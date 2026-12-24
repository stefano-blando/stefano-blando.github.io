---
title: 'ClimX: First on the Uncertainty Track, 27th of 475 on the Main Track'
date: '2026-12-24'
summary: >-
  My emulator of the NorESM2-MM climate model finished first of 27 on the ClimX uncertainty-quantification
  track and 27th of 475 on the main track. The code is now public and reproduces both submissions bit for bit.
authors:
  - Stefano Blando
tags:
  - Award
  - Kaggle
  - Climate Emulation
  - Climate Extremes
  - Uncertainty Quantification
---

The final leaderboards of **ClimX**, the Kaggle competition on emulating climate extremes organised by the Image Processing Lab of the University of Valencia, are out:

- **Uncertainty-quantification track: 1st of 27**, score **0.54325** (second place 0.54310).
- **Main track: 27th of 475** (top 5.7%), score **0.10707**.

The task was to emulate NorESM2-MM, an Earth-system model: from the greenhouse-gas and aerosol forcings of SSP2-4.5 alone, produce daily maps of temperature and precipitation for 2015–2100, scored through 15 indices of climate extremes region by region. The uncertainty track scores the spread of the emulator's ensemble.

The emulator has no neural network: distributional pattern scaling on global warming, plus daily weather resampled from simulated years matched on warming. The full method and an interactive globe of its projections are on the project page.

The code is released under Apache-2.0. A run on a 32-core node reproduces both final submissions **bit for bit** (maximum absolute difference 0).

- [View the project page](/projects/climx-climate-emulator/)
- Code: [climx-repro](https://github.com/stefano-blando/climx-repro)
- Competition: [ClimX on Kaggle](https://www.kaggle.com/competitions/climx-main-track)
