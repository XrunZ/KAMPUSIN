---
name: ponytail
description: Write concise, elegant, idiomatic, and clean code without bloat or premature abstractions. Use when refactoring, simplifying functions, reducing cognitive load, and keeping codebases tidy.
---

# Ponytail — Concise, Maintainable & Idiomatic Clean Code

A ponytail ties messy hair neatly together without cutting off what matters. In software, write clean, compact, and expressive code without unnecessary boilerplate, over-engineering, or premature abstractions.

## Principles of Ponytail Code

1. **Delete What Doesn't Pay Rent**:
   - No dead imports, unused utility functions, commented-out dead code, or redundant wrappers.
   - If a helper is used only once in 3 lines, keep it inline instead of introducing an abstraction layer.

2. **Early Returns & Flat Hierarchy**:
   - Avoid deep nesting (`if` inside `if` inside `for`). Use guard clauses and return early.
   - Keep cyclomatic complexity under control.

3. **Colocation Over Fragmentation**:
   - Keep related state, types, and helpers close to where they are consumed.
   - Don't scatter a single component's helpers across 4 different files unless shared across multiple domains.

4. **Idiomatic Language Idioms**:
   - **Go**: Return early on `err != nil`, use standard library where suitable, avoid heavyweight frameworks for simple tasks, handle context cancellation.
   - **TypeScript / Next.js**: Leverage union types, avoid `any`, make use of native `Promise.allSettled`, use Server Components by default to eliminate client-side state hooks where static or SSR is sufficient.

5. **Clarity Over Cleverness**:
   - Write code that a teammate can read and understand in 10 seconds without needing to look up exotic meta-programming tricks.
   - Meaningful naming (`opportunitiesByDeadline`, `isPendingSubmission`) over cryptic shorthand.
