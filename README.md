# CORE DUMP - Saboteur AI Implementation

Adaptive failure-generation system for the CORE DUMP retro debugging game.

## Overview

This implementation focuses on the core AI logic that learns from player behavior and generates increasingly challenging crash scenarios. All UI and browser storage are mocked for testing.

## Architecture

### Core Components

**PlayerModel** (`src/player-model.js`)
- Tracks player diagnostic patterns (which crash dump sections they examine first)
- Records performance per failure type (success rate, response time)
- Calculates confidence scores and identifies weaknesses
- Serializable for persistence

**SaboteurAI** (`src/saboteur-ai.js`)
- Generates adaptive crash scenarios based on player behavior
- Adjusts difficulty (1-5 scale) based on skill level
- Applies misdirection to player's preferred diagnostic areas
- Adds red herrings proportional to difficulty

**CrashGenerator** (`src/crash-generator.js`)
- Creates valid, internally consistent crash dumps
- Supports 6 failure types: null pointer, stack overflow, division by zero, buffer overflow, invalid opcode, segmentation fault
- Generates realistic memory dumps, register states, and stack traces

**MemoryMock** (`src/memory-mock.js`)
- Mock implementation of browser localStorage
- Includes adapter for actual browser storage when needed

## Adaptive Logic

### Learning Phase (Rounds 1-5)
- Observes which diagnostic areas player checks first
- Tracks success rates per failure type
- Builds baseline performance profile

### Adaptation Phase (Round 6+)
- **Difficulty Scaling**: Increases from 1-5 based on skill level and rounds played
- **Misdirection**: Intensity scales 0-1, adds misleading data to player's preferred areas
- **Weakness Targeting**: 70% chance to select failure types player struggles with
- **Red Herrings**: Adds suspicious but irrelevant data proportional to difficulty

### Misdirection Strategies

**Register Misdirection**: Low addresses that look like null but aren't, zero values in non-critical registers

**Memory Misdirection**: Classic suspicious patterns (0xDEADBEEF, null bytes) in non-relevant locations

**Stack Misdirection**: Deep call stacks that appear problematic but are valid

**Error Code Misdirection**: Secondary error codes suggesting alternative failures

## Usage

### Run Tests
```bash
npm test
```

### Run Demo
```bash
npm run demo
```

The demo simulates 15 rounds of gameplay showing:
- Adaptive difficulty progression
- Misdirection application
- Player model evolution
- Performance statistics

## Key Design Decisions

**Rule-Based, Not ML**: Uses transparent algorithms instead of black-box models for explainability

**Client-Side Only**: All logic runs in browser, no backend required

**Deterministic Validation**: Every generated crash is verifiable against documented rules

**Fair Challenge**: Misdirection adds difficulty but never makes crashes unsolvable

## File Structure

```
src/
├── saboteur-ai.js       # Main adaptive AI logic
├── player-model.js      # Player behavior tracking
├── crash-generator.js   # Valid crash scenario generation
├── memory-mock.js       # Storage abstraction
└── saboteur-demo.js     # Interactive demonstration

test/
└── saboteur-ai.test.js  # Comprehensive test suite

.kiro/
├── planning/            # Requirements and roadmap
├── reasoning/           # Technical decisions
└── steering/            # Development standards
```

## Testing Coverage

- Player model state management and serialization
- Crash generation for all 6 failure types
- Adaptive difficulty scaling
- Misdirection application logic
- Storage persistence
- Baseline data threshold detection

## Next Steps

1. Integrate with UI layer (retro console rendering)
2. Implement actual browser localStorage
3. Add tutorial mode for new players
4. Create multiple-choice answer generation
5. Build score tracking and statistics display
