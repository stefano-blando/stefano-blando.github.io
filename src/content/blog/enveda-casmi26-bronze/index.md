---
title: 'Kaggle Bronze Medal in Enveda CASMI 2026'
date: '2026-12-15'
summary: >-
  A bronze medal in Enveda CASMI 2026, the Kaggle competition on identifying molecules from their mass
  spectra: 375th of 7,276 teams, top 5.2%.
authors:
  - Stefano Blando
tags:
  - Award
  - Kaggle
  - Mass Spectrometry
  - Molecule Identification
  - Machine Learning
---

**Enveda CASMI 2026** closed on Kaggle with a **bronze medal**: **375th of 7,276 teams** (top 5.2%), private score **0.380**.

The competition asked for the chemical structure behind tandem mass spectra of unknown molecules: for each molecule, up to 25 ranked candidate structures, scored by mean reciprocal rank of the true one (MRR@25). Submissions ran as offline notebooks within a 9-hour limit, and NIST spectral data was not allowed.

My solution retrieves candidate structures by mass and formula from a large pool of known molecules, then re-ranks them with an ensemble of models that score how well a spectrum matches a structure.

- Competition: [Enveda CASMI 2026 on Kaggle](https://www.kaggle.com/competitions/enveda-casmi26-molecule-id-mass-spectra)
