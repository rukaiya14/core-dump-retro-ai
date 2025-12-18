# CORE DUMP - Project Overview

## Core Concept
CORE DUMP is a retro crash-debugging game that recreates the experience of diagnosing system failures through 1980s–90s style crash consoles. Players will be presented with authentic-looking memory dumps, register states, stack traces, and cryptic error codes, then must identify the root cause from multiple-choice options.

## Player Experience
Each round will present a simulated system crash with:
- Hexadecimal memory dumps showing corrupted or suspicious values
- CPU register states (PC, SP, flags, general-purpose registers)
- Stack traces with function call sequences
- Error codes and brief system messages
- Multiple diagnostic options to choose from

Players will need to correlate information across different sections of the crash dump to identify patterns like:
- Null pointer dereferences (address 0x00000000 in registers)
- Stack overflows (SP pointing outside valid range)
- Division by zero (specific error codes + register states)
- Buffer overflows (corrupted return addresses on stack)
- Invalid opcodes (illegal instruction patterns)

## Why This Qualifies as Retro UI
Crash consoles are quintessentially retro interfaces that modern developers rarely encounter:
- **Historical Authenticity**: Systems like MS-DOS, early Unix, Amiga Guru Meditation, and Commodore 64 BASIC errors used text-based crash dumps as primary debugging interfaces
- **Aesthetic Elements**: Monospace fonts, limited color palettes (amber/green CRT, blue screens), ASCII art borders, blinking cursors
- **Interaction Patterns**: Read-only information displays, cryptic hexadecimal notation, minimal user guidance
- **Cultural Nostalgia**: These screens evoke the era when debugging meant reading raw memory and understanding low-level system behavior

Unlike arcade games (which are commonly revived), crash consoles represent a forgotten category of retro interface that developers will find both nostalgic and educational.

## The Modern AI Twist
CORE DUMP will feature an adaptive failure-generation system that evolves based on player behavior:

### Learning Phase
The system will track which diagnostic patterns the player uses most frequently:
- Do they always check register values first?
- Do they rely heavily on error codes?
- Do they scan memory dumps for null bytes?
- How quickly do they identify specific failure types?

### Adaptation Phase
Based on observed patterns, the AI will generate increasingly sophisticated crash scenarios:
- **Misdirection**: Place red herrings in the player's preferred diagnostic area (e.g., suspicious-looking but valid memory values)
- **Multi-layered Failures**: Combine symptoms that could indicate multiple problems, requiring deeper analysis
- **Edge Cases**: Generate valid but unusual crash states that don't fit common patterns
- **Constraint Satisfaction**: Ensure all generated crashes are technically valid and internally consistent

### Key Principle
The AI generates failures, not solutions. It creates challenging scenarios but never attempts to solve them. All crash states must be deterministically verifiable against rule-based logic.

## What Makes CORE DUMP Different
- **Not an arcade game**: Focuses on analytical thinking rather than reflexes or pattern memorization
- **Educational value**: Teaches real debugging concepts through gameplay
- **Adaptive difficulty**: Learns from player behavior to maintain optimal challenge level
- **Authentic retro aesthetic**: Recreates forgotten interfaces, not just pixel art
- **Explainable AI**: All generated scenarios follow transparent rules that can be verified

## Success Criteria
The game will be considered successful if:
- Players experience authentic retro crash console aesthetics
- The adaptive system demonstrably adjusts difficulty based on player behavior
- All generated crash scenarios are technically valid and solvable
- The experience is engaging for both nostalgic developers and newcomers
- The system runs entirely client-side with no backend dependencies
