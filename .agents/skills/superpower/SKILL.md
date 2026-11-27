---
name: superpower
description: Systematic planning, task breakdown, and structured execution for software engineering. Use when planning features, breaking down complex tasks, organizing milestones, and verifying deliverables step-by-step.
---

# Superpower — Structured Engineering Planning & Execution

Use this skill to transform ambiguous or multi-step engineering tasks into clear, disciplined, and verifiable implementations.

## Core Principles

1. **Clarity Precedes Code**: Never write code without knowing the exact inputs, outputs, side effects, and acceptance criteria.
2. **Atomic Milestones**: Decompose work into discrete, verifiable phases (Phase 1: Foundation/Schema → Phase 2: Core Logic/API → Phase 3: UI/Integration → Phase 4: Verification).
3. **Continuous Verification**: Every milestone must have an explicit verification step (lint, unit test, build, curl check, or visual proof).
4. **Scope Shielding**: Strictly protect the MVP scope. Defer secondary ideas into a backlog rather than inflating current tasks.

## Step-by-Step Planning Framework

### 1. Context Assessment
- Identify affected files, models, endpoints, and components.
- Review existing conventions, dependencies, and environment constraints.
- Spot potential breaking changes or hidden state mutations before modifying code.

### 2. Milestone Decomposition
Format every execution plan with:
- **Phase Goal**: Single-sentence definition of success.
- **Touched Files**: Explicit paths intended for modification or creation.
- **Action Items**: Bulleted technical actions.
- **Verification Command**: Exact CLI command or test to validate correctness.

### 3. Execution Discipline
- Make the smallest change that completely satisfies the immediate goal.
- Avoid batching multiple unrelated refactors into a feature task.
- When an unexpected bug occurs, stop and isolate the root cause before applying patches.

### 4. Definition of Done Checklist
- [ ] Code compiles without warnings or errors (`go build`, `npm run build`).
- [ ] Linter & typechecker pass with 0 errors (`npm run lint`, `go vet`).
- [ ] Automated tests pass (`go test ./...`, test suites).
- [ ] Manual smoke test confirms expected response or UI behavior.
- [ ] Documentation updated if contracts, routes, or env variables changed.
