---
title: Ottimizzazione Robusta di Portafoglio sotto Disruption Sistemiche di Mercato (PFSE)
date: '2026-03-06'
category: research
summary: >-
  PFSE esegue il passo robusto di MCD nello spazio dei fattori: breakdown point del 25% in circa un
  decimo del tempo di calcolo di MCD. Sharpe out-of-sample 1,87 contro 1,63 della covarianza campionaria
  sull'S&P 500 (2015-2025). Sottomesso a Computational Economics.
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
    url: /it/projects/robust-portfolio-optimization/#esplora-lo-stimatore
  - icon: hero/document-text
    name: Paper
    url: /publications/robust-port-opt/
---

Questo progetto introduce il **Parallel Factor Space Estimator (PFSE)**, un framework ibrido per la stima robusta della covarianza che risolve un trade-off fondamentale nel portfolio management istituzionale: gli stimatori robusti tradizionali (MCD, Tyler) offrono forti garanzie statistiche ma sono computazionalmente impraticabili per il ribilanciamento giornaliero di oltre 100 asset, mentre i metodi efficienti (Ledoit-Wolf, sample covariance) hanno breakdown point nullo contro contaminazioni sistematiche.

PFSE sfrutta un'intuizione strutturale: durante disruption sistemiche di mercato, come flash crash, shock di politica monetaria o contagio di crisi, i movimenti estremi si propagano attraverso **fattori comuni**, non componenti idiosincratiche. Concentrando la stima robusta in uno spazio fattoriale ridotto di dimensione k (k=5 contro p=100-500), PFSE eredita il breakdown point del 25% di MCD in **circa un decimo del suo tempo di calcolo**.

*Lavoro con Alessio Farcomeni (University of Roma Tor Vergata). Sottomesso a Computational Economics (Springer), marzo 2026.*

## Risultati principali

Dall'articolo sottomesso:

- **Calcolo (100 titoli, 2.500 giorni):** 2,9 s contro 28,5 s di MCD, circa un decimo del tempo; numero di condizionamento 324 contro 5.248.
- **Simulazione (minima varianza, contaminazione per righe):** la covarianza campionaria perde il 31% dello Sharpe tra lo 0% e il 10% di contaminazione (da 0,192 a 0,132); PFSE resta tra 0,167 e 0,179 e la supera da circa il 5%.
- **Backtest S&P 500 (2015-2025, minima varianza):** Sharpe 1,87 contro 1,63 della covarianza campionaria e 1,61 dei pesi uguali; 2,54 contro 2,22 durante il crollo del COVID-19; turnover più basso del 42% (18,3% contro 31,6% l'anno).
- **Cinque scenari di stress:** lo Sharpe più alto in quattro su cinque; 0,22 nello scenario a cambio di regime, dove i pesi uguali e il portafoglio a massimo Sharpe con covarianza campionaria vanno in negativo.

## Esplora lo stimatore

<div data-widget="pfse"></div>
<p class="figure-caption">Perché lo stimatore di covarianza conta. Due titoli, 240 giorni simulati con correlazione 0,65. Aumenta la quota di giorni colpiti da una perturbazione, o trascina il gruppo perturbato: la covarianza campionaria (tratteggiata) segue ogni giorno anomalo e la sua correlazione crolla, mentre la stima robusta (continua: minimo determinante della covarianza sul 75% dei giorni, quindi breakdown point del 25%, la garanzia che PFSE conserva facendo il passo robusto nello spazio dei fattori) resta sui giorni ordinari e segnala gli altri. Tutto è calcolato dal vivo nella pagina; nessun risultato dell'articolo è riportato nel grafico.</p>
