---
title: Multi-Agent Orchestration
date: '2026-03-18'
category: competition
summary: >-
  Event-driven multi-agent coordination system for auction-based procurement, inventory allocation,
  and real-time fulfillment under demand uncertainty.
tags:
  - Multi-Agent Systems
  - Event-Driven Systems
  - Auctions
  - Inventory Systems
  - Economic Coordination
  - MCP
  - Python
  - Hackathon
links:
  - icon: brands/github
    name: Code
    url: https://github.com/stefano-blando/multi-agent-orchestration
  - icon: hero/play-circle
    name: Runtime Explorer
    url: /projects/multi-agent-orchestration/#interactive-explorer
---

This project can be read as a system for **real-time economic coordination** under changing phases, partial information, and hard timing constraints.

The system is structured as an **event-driven multi-agent orchestration layer**. It listens to the game through SSE events, keeps a runtime representation of the environment, and switches strategy depending on the current phase of play: policy update, procurement auction, inventory reconciliation, and fulfillment.

What makes the project interesting is not just the use of multiple agents, but the way orchestration is tied to operational robustness. Different capability sets are activated at different stages, while local persistence, metrics, and replay analysis help make decisions more stable under noisy runtime conditions.

In practice, it is a good example of a project where agentic design had to be grounded in execution reliability rather than in generic prompting alone. The deeper pattern is **auction-based coordination with inventory constraints and demand handling**.

## Interactive explorer

<div data-widget="orchestration"></div>
<p class="figure-caption">The runtime's operating cycle. In each of the four phases, messages travel along that phase's routes and the agents they reach light up; the faint lines are the full wiring across phases. Click a phase to hold it. An architecture diagram, not a benchmark: no score is shown.</p>
