---
title: 'ClimX: primo nella track sull’incertezza, 27° su 475 nella track principale'
date: '2026-12-24'
summary: >-
  Il mio emulatore del modello climatico NorESM2-MM si è classificato primo su 27 nella track di
  quantificazione dell’incertezza di ClimX e 27° su 475 nella track principale. Il codice è ora pubblico
  e riproduce entrambe le sottomissioni bit per bit.
authors:
  - Stefano Blando
tags:
  - Award
  - Kaggle
  - Climate Emulation
  - Climate Extremes
  - Uncertainty Quantification
---

Sono uscite le classifiche finali di **ClimX**, la competizione Kaggle sull’emulazione degli estremi climatici organizzata dall’Image Processing Lab dell’Università di Valencia:

- **Track di quantificazione dell’incertezza: 1° su 27**, punteggio **0,54325** (secondo posto 0,54310).
- **Track principale: 27° su 475** (top 5.7%), punteggio **0,10707**.

Il compito era emulare NorESM2-MM, un modello del sistema Terra: a partire solo dai forzanti di gas serra e aerosol dello scenario SSP2-4.5, produrre mappe giornaliere di temperatura e precipitazione per il 2015–2100, valutate regione per regione attraverso 15 indici di estremi climatici. La track sull’incertezza valuta la dispersione dell’ensemble dell’emulatore.

L’emulatore non usa reti neurali: pattern scaling distribuzionale sul riscaldamento globale, più meteo giornaliero ricampionato da anni simulati con riscaldamento corrispondente. Il metodo completo e un globo interattivo delle sue proiezioni sono nella pagina del progetto.

Il codice è rilasciato con licenza Apache-2.0. Un’esecuzione su un nodo a 32 core riproduce entrambe le sottomissioni finali **bit per bit** (differenza assoluta massima 0).

- [Vai alla pagina del progetto](/it/projects/climx-climate-emulator/)
- Codice: [climx-repro](https://github.com/stefano-blando/climx-repro)
- Competizione: [ClimX su Kaggle](https://www.kaggle.com/competitions/climx-main-track)
