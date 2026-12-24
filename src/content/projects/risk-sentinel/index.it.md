---
title: RiskSentinel - Simulatore Agentico di Rischio Sistemico
date: '2026-03-15'
category: competition
summary: >-
  Simulatore multi-agente di rischio sistemico per l'analisi del contagio finanziario su 210 titoli
  S&P 500, sviluppato per Microsoft AI Dev Days Hackathon 2026 e distribuito come app interattiva
  Streamlit.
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

RiskSentinel e un **simulatore agentico di rischio sistemico** costruito attorno a una domanda che trovo insieme pratica e concettualmente interessante: se un grande nodo finanziario viene colpito da uno shock, come possiamo rendere la propagazione di quello stress visibile, confrontabile e spiegabile in tempo reale?

Sviluppato per il **Microsoft AI Dev Days Hackathon 2026**, il progetto combina tre modelli di contagio, analytics topology-aware e un workflow multi-agente bounded sopra dati di rete di mercato di livello research-grade. Lo scopo non e solo simulare le cascades, ma renderle piu facili da ispezionare tramite interazione in linguaggio naturale, visualizzazione interattiva e confronto tra modelli.

Cio che fa funzionare il progetto e la combinazione di livelli che spesso restano separati: un vero motore di simulazione di rete, un'interfaccia che rende i risultati esplorabili e un livello agentico che aiuta a interpretare cio che sta accadendo senza fingere di sostituire il motore quantitativo sottostante.

Il risultato e un prototipo pratico per il **monitoraggio del rischio sistemico**, a cavallo tra finanza quantitativa, sistemi complessi e supporto decisionale assistito da AI.

<div data-widget="contagion" data-src="/data/networks-shock.json"></div>
<p class="figure-caption">La cascata DebtRank di RiskSentinel sulla rete reale dei titoli. Ogni punto è uno di 186 titoli S&P 500, collocato in base a come si è mosso con gli altri nel 2015–2024; due titoli sono collegati quando la loro correlazione a 60 giorni supera 0,3 in valore assoluto, come nell'app. Clicca un titolo per colpirlo: lo stress si propaga a ondate, e ogni titolo sotto stress ne trasmette una quota, pesata per la correlazione, una sola volta. In tutte e tre le date lo shock finisce per raggiungere ogni titolo; cambia il modo. A novembre 2017 (12% delle coppie collegate) uno shock a JPMorgan raggiunge 40 titoli direttamente e gli altri con altre due ondate; a marzo 2020 (97% collegate) la sola prima ondata ne raggiunge 184 su 185. Un'illustrazione del meccanismo su correlazioni reali, non una previsione.</p>

Puoi esplorare il progetto qui:
* **[Repository](https://github.com/stefano-blando/risk-sentinel)**
* **[App](https://risk-sentinel-stefanoblando.streamlit.app/)**
