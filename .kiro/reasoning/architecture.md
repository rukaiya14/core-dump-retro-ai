# reasoning/architecture.md

## High-Level Architecture Overview

CORE DUMP follows a strict separation-of-concerns architecture where the UI layer is a read-only renderer and input collector, while all game intelligence resides in dedicated logic modules.

```
┌─────────────┐    User Input     ┌─────────────────┐
│    User     │ ─────────────────▶│   UI Renderer   │
│             │◀───── Display ────│   (app.js)      │
└─────────────┘                   └─────────┬───────┘
                                            │
                                            │ Diagnostic Pattern
                                            │ & Response Recording
                                            ▼
                                  ┌─────────────────┐
                                  │  PlayerModel    │
                                  │  - Tracks behavior │
                                  │  - Calculates skill │
                                  │  - Identifies weakness │
                                  └─────────┬───────┘
                                            │
                                            │ Player State
                                            ▼
                                  ┌─────────────────┐
                                  │  SaboteurAI     │
                                  │  - Adaptive difficulty │
                                  │  - Misdirection logic │
                                  │  - Explainability │
                                  └─────────┬───────┘
                                            │
                                            │ Failure Type Selection
                                            ▼
                                  ┌─────────────────┐
                                  │ CrashGenerator  │
                                  │ - Valid scenarios │
                                  │ - Semantic metadata │
                                  │ - Internal consistency │
                                  └─────────┬───────┘
                                            │
                                            │ Crash Object
                                            ▼
                                  ┌─────────────────┐
                                  │   Crash Data    │
                                  │ + misdirection  │
                                  │ + generationContext │
                                  │ + semanticMetadata │
                                  └─────────────────┘
```

## Separation of Concerns

### UI Renderer (app.js)
- **Responsibility:** Display crash data, collect user input, manage game flow
- **Constraints:** Read-only access to crash objects, no business logic
- **Data Flow:** Receives crash objects → renders to DOM → collects user input → passes to logic layer

### Game Logic Layer
- **SaboteurAI:** Orchestrates adaptive difficulty and crash generation
- **PlayerModel:** Tracks behavior patterns and performance metrics
- **CrashGenerator:** Creates valid, consistent crash scenarios

### Data Flow Between Components

1. **Initialization:** UI creates PlayerModel and SaboteurAI instances
2. **Round Start:** UI calls `saboteurAI.generateAdaptiveCrash()`
3. **Crash Generation:** SaboteurAI queries PlayerModel for weaknesses, selects failure type, generates crash via CrashGenerator
4. **Misdirection:** SaboteurAI applies constraint-safe misdirection based on player patterns
5. **Display:** UI renders crash object without modification
6. **User Input:** UI collects diagnostic choice and response time
7. **Recording:** UI calls `playerModel.recordAttempt()` and `playerModel.recordDiagnosticPattern()`
8. **Feedback:** UI displays result modal with crash explanation
9. **Next Round:** Process repeats with updated player model

## Read-Only UI Principle

The UI layer intentionally cannot modify crash objects or game logic. This ensures:

- **Explainability:** All misdirection is explicitly tracked in `crash.misdirection.redHerrings`
- **Testability:** Logic components can be tested independently
- **Maintainability:** Clear boundaries prevent UI concerns from leaking into AI logic
- **Debuggability:** Crash validity can be verified without UI interference

## Data Persistence

Player data persists via browser localStorage using the MemoryMock/LocalStorageAdapter pattern:
- PlayerModel serializes to JSON
- UI handles save/load operations
- No server dependency required

## Error Handling Strategy

- **Graceful Degradation:** Missing semantic metadata triggers fallback logic
- **Defensive Programming:** CrashGenerator guarantees semantic metadata exists
- **User Feedback:** Invalid states display helpful error messages
- **Development Warnings:** Console warnings for missing expected data
