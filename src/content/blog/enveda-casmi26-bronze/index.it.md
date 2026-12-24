---
title: 'Medaglia di bronzo Kaggle in Enveda CASMI 2026'
date: '2026-12-15'
summary: >-
  Una medaglia di bronzo in Enveda CASMI 2026, la competizione Kaggle sull’identificazione di molecole
  dai loro spettri di massa: 375° su 7.276 team, top 5,2%.
authors:
  - Stefano Blando
tags:
  - Award
  - Kaggle
  - Mass Spectrometry
  - Molecule Identification
  - Machine Learning
---

**Enveda CASMI 2026** si è chiusa su Kaggle con una **medaglia di bronzo**: **375° su 7.276 team** (top 5,2%), punteggio privato **0,380**.

La competizione chiedeva la struttura chimica dietro gli spettri di massa tandem di molecole sconosciute: per ogni molecola, fino a 25 strutture candidate in ordine, valutate con il reciprocal rank medio di quella vera (MRR@25). Le sottomissioni giravano come notebook offline entro 9 ore, e i dati spettrali NIST non erano ammessi.

La mia soluzione recupera le strutture candidate per massa e formula da un ampio insieme di molecole note, poi le riordina con un ensemble di modelli che valutano quanto uno spettro corrisponde a una struttura.

- Competizione: [Enveda CASMI 2026 su Kaggle](https://www.kaggle.com/competitions/enveda-casmi26-molecule-id-mass-spectra)
