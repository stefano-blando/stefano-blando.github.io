---
title: ClimX - Emulare gli estremi climatici
date: '2026-12-15'
category: competition
summary: >-
  Un emulatore statistico del modello climatico NorESM2-MM che genera temperatura e precipitazione
  giornaliere per uno scenario di emissioni mai visto, a partire dai soli forzanti. Primo su 27 nella
  track di quantificazione dell'incertezza di ClimX, 27° su 475 nella track principale.
tags:
  - Emulazione Climatica
  - Estremi Climatici
  - Quantificazione dell'Incertezza
  - Regressione Quantile
  - Kaggle
  - Python
feature: climx-globe
links:
  - icon: brands/github
    name: Codice
    url: https://github.com/stefano-blando/climx-repro
  - icon: hero/trophy
    name: Competizione
    url: https://www.kaggle.com/competitions/climx-main-track
---

**ClimX** (Kaggle, organizzata dall'Image Processing Lab dell'Università di Valencia) chiedeva un emulatore di NorESM2-MM, un modello del sistema Terra. Dati solo i forzanti di gas serra e aerosol dello scenario SSP2-4.5, l'emulatore doveva produrre mappe giornaliere di temperatura media, massima e minima e di precipitazione per il 2015–2100 sulla griglia nativa del modello (192 × 288). Le mappe vengono valutate attraverso 15 indici ETCCDI di estremi climatici (giorno più caldo, giorni di gelo, ondate di calore, cinque giorni più piovosi e altri), regione per regione. Una seconda track valuta la dispersione dell'ensemble dell'emulatore attraverso il CRPS dei suoi quantili.

<div data-widget="climx-dial" data-src="/data/climx-dial.json"></div>
<p class="figure-caption">Ogni punto è un anno simulato delle run di addestramento, al suo riscaldamento medio globale rispetto al 1850–1900. Per l'anno scelto di SSP2-4.5, i punti evidenziati sono i 240 anni che l'emulatore estrae, abbinati sul riscaldamento previsto dai loro forzanti e più luminosi quanto più l'abbinamento è stretto; il loro meteo giornaliero diventa le 240 realizzazioni. Dati: NorESM2-MM, CMIP6, tramite ClimX; solo medie globali annue.</p>

L'emulatore non usa reti neurali. Lavora in tre passi:

* **Riscaldamento.** Una risposta al forzante dei gas serra su due scale temporali (6 e 20 anni) prevede la temperatura media globale di ogni anno.
* **Distribuzioni locali.** Per ogni cella della griglia, stagione e variabile, 27 quantili della distribuzione giornaliera sono regrediti sul forzante, pesando gli anni di addestramento per quanto il loro riscaldamento è vicino a quello dell'anno obiettivo.
* **Meteo reale.** Ogni anno obiettivo estrae 240 anni simulati dagli scenari di addestramento con un livello di riscaldamento simile e ne proietta il meteo giornaliero sulle distribuzioni previste, così che ondate di calore, periodi secchi e legami tra variabili vengano dal modello climatico stesso. Gli indici sono calcolati su ciascuna delle 240 realizzazioni e poi mediati.

Il modello è stimato solo sui dati degli organizzatori e si addestra in circa un minuto su 32 core CPU. Il codice pubblicato riproduce entrambe le sottomissioni finali bit per bit. Il suo nucleo parte da un notebook pubblico della competizione con licenza Apache-2.0 (*climx-sota-main-track*, di maverickss26).

**Risultato:** primo su 27 nella track di quantificazione dell'incertezza (CRPS nNSE 0,54325) e 27° su 475 nella track principale (nNSE 0,10707).
