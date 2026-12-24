---
title: >-
  Statistical model checking of the Island Model: an established economic agent-based model of
  endogenous growth
authors:
  - me-it
  - Giorgio Fagiolo
  - Daniele Giachini
  - Andrea Vandin
  - Ernest Ivanaj
date: '2026-04-12'
publishDate: '2026-03-20T00:00:00Z'
type: Conference paper
venue: MARS @ ETAPS 2026, Torino, Italia (EPTCS vol. 443, pp. 3-22)
venue_short: MARS 2026
doi: 10.4204/EPTCS.443.2
pdf: https://arxiv.org/pdf/2604.04543
abstract: >-
  I modelli agent-based (ABM) sono sempre piu usati per studiare fenomeni economici complessi come
  la crescita endogena, ma la loro analisi si basa spesso su esercizi Monte Carlo ad hoc senza
  garanzie statistiche formali. Mostriamo come lo statistical model checking (SMC), e in particolare
  MultiVeStA, possa automatizzare e arricchire l'analisi di un ABM classico: l'Island Model di
  Fagiolo e Dosi, che cattura il trade-off tra exploration ed exploitation nella ricerca
  tecnologica. Riproduciamo i principali stylized facts del modello originale con intervalli di
  confidenza formali, confermiamo l'ottimalita di tassi moderati di esplorazione e svolgiamo
  un'analisi di sensibilita controfattuale su returns to scale, trasferimento di skill e localita
  della conoscenza. Usando il Welch's t-test integrato in MultiVeStA, 6 confronti su 7 tra coppie di
  parametri producono traiettorie di crescita statisticamente differenti, mentre l'eccezione rivela
  un effetto di saturazione nella localita della conoscenza. I risultati mostrano che lo SMC offre
  una metodologia fondata e riproducibile per l'analisi quantitativa di modelli economici
  agent-based.
summary: >-
  Presentato a MARS @ ETAPS 2026, questo paper usa MultiVeStA per dare all'Island Model un'analisi
  statistica piu rigorosa e riproducibile.
tags:
  - Agent-Based Modeling
  - Computational Economics
  - Statistical Model Checking
  - MultiVeStA
  - Endogenous Growth
  - MATLAB
featured: true
pillar: trust
image:
  caption: Validazione statistica dell'Island Model con MultiVeStA
  focal_point: ''
  preview_only: false
links:
  - name: Proceedings
    url: https://cgi.cse.unsw.edu.au/~eptcs/paper.cgi?MARS2026.2
  - name: Post di Accettazione
    url: /blog/mars-etaps-2026-acceptance/
  - name: Resoconto Presentazione
    url: /blog/mars-etaps-2026-presentation/
  - name: Interactive Explorer
    url: /it/projects/island-model-smc/#esplora-il-modello
  - name: Code
    url: https://github.com/andrea-vandin/MultiVeStA
---
