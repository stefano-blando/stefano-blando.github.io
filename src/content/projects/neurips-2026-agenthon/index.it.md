---
title: NeurIPS 2026 Agenthon - Verifiable AI for Quantitative Finance
date: '2026-08-15'
category: competition
summary: >-
  Quattro sistemi ad agenti per il NeurIPS 2026 Agenthon (QFBench 2.0): un agente di coding che verifica il
  proprio codice, un previsore probabilistico che trasforma testo macro in view con l'entropy pooling, una
  riscrittura nativa in Rust del simulatore di mercato ABIDES e un predittore con citazioni verificate.
tags:
  - Sistemi Multi-Agente
  - Finanza Quantitativa
  - AI Agentica
  - Simulazione di Mercato
  - Previsione Serie Storiche
  - AI Verificabile
  - Python
  - Rust
  - Docker
links: []
---

Il **NeurIPS 2026 Agenthon** (QFBench 2.0, organizzato dalla Society of Quantitative Analysts e dal CEWIT, Stony Brook University) chiedeva se agenti AI possano svolgere lavoro di finanza quantitativa verificato, non solo plausibile. Ogni sistema girava come immagine Docker sigillata e doveva superare controlli di ammissibilità (integrità, schema, cutoff dei dati, controlli di dominio) prima di ricevere un punteggio.

Ho costruito un sistema per ciascuna delle quattro track:

* **Coding.** Un agente LLM che scrive codice di finanza quantitativa, lo esegue in sandbox e lo corregge in un ciclo di verifica finché gli output superano i controlli del task.
* **Forecasting.** Un previsore probabilistico per tassi, cambi e serie macro: un motore econometrico e un simulatore Monte Carlo forniscono la distribuzione a priori, mentre notizie macro e calendario degli eventi (FOMC, BCE) diventano view integrate con l'entropy pooling di Meucci. Valutato con CRPS, un termine a variogramma per la distribuzione congiunta e una penalità sulle code; validato su un backtest storico di 13.754 schede di previsione (2006–2026).
* **Simulation.** Una riscrittura nativa in Rust del simulatore di mercato a eventi discreti ABIDES (borsa, order book, modello di latenza), che doveva riprodurre il simulatore di riferimento su una suite di regressione semantica e conservarne i fatti stilizzati prima che contasse la velocità.
* **Explainability.** Un predittore per domande finanziarie su dati tabellari che deve citare un corpus di evidenze congelato per ogni affermazione: retrieval, allineamento degli span e guardrail, eseguiti in modo deterministico perché ogni affermazione rimandi a un passaggio che la sostiene.

Le lezioni principali riguardano la validazione: un backtest costruito in proprio può divergere dalla costruzione dei task dell'organizzatore, e in un benchmark di simulazione decide il tempo end-to-end del container, non la velocità del ciclo interno.
