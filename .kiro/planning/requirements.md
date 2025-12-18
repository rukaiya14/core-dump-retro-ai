# CORE DUMP - Requirements

## Functional Requirements

### Crash Generation System
- [ ] Generate valid crash dumps with memory addresses, register states, stack traces, and error codes
- [ ] Ensure all crash scenarios are internally consistent (e.g., if PC points to address X, that address must appear in memory dump)
- [ ] Support multiple failure types: null pointer dereference, stack overflow, division by zero, buffer overflow, invalid opcode, segmentation fault
- [ ] Randomize non-critical values (memory contents, register values) while maintaining crash validity
- [ ] Generate 3-4 plausible diagnostic options per crash, with only one correct answer

### Player Diagnosis Interface
- [ ] Display crash information in authentic retro console format with monospace font and limited color palette
- [ ] Present multiple-choice diagnostic options clearly
- [ ] Provide immediate feedback on correct/incorrect answers
- [ ] Show explanation of correct answer after each round
- [ ] Track player score and round progression

### Adaptive AI System
- [ ] Monitor player diagnostic patterns across multiple rounds (minimum 5 rounds for baseline)
- [ ] Track which information sources player examines (registers, memory, stack, error codes)
- [ ] Identify which failure types player solves quickly vs. struggles with
- [ ] Adjust crash generation to introduce misdirection in player's preferred diagnostic areas
- [ ] Increase difficulty gradually by generating multi-symptom scenarios
- [ ] Maintain fairness: all generated crashes must remain solvable through logical analysis

### Player Modeling
- [ ] Store player behavior data in browser local storage (no server required)
- [ ] Calculate confidence scores for each failure type based on player accuracy
- [ ] Identify player's diagnostic strategy (register-first, memory-first, error-code-first)
- [ ] Reset player model on request or after extended inactivity

### Game Flow
- [ ] Start with tutorial mode explaining crash dump components
- [ ] Progress through increasingly difficult rounds
- [ ] Display current difficulty level and adaptation status
- [ ] Allow player to restart or continue from previous session
- [ ] Provide end-game summary with performance statistics

## Non-Functional Requirements

### Client-Side Only
- [ ] All logic must run entirely in the browser with no backend API calls
- [ ] Player data must persist using browser local storage only
- [ ] Crash generation and AI adaptation must execute client-side
- [ ] No external dependencies on runtime (libraries bundled at build time)

### Explainable Logic
- [ ] All crash generation rules must be documented and verifiable
- [ ] AI adaptation decisions must be traceable to specific player behaviors
- [ ] Correct answers must be deterministically provable from crash state
- [ ] No black-box ML models; use transparent rule-based systems only

### Constraint Validity
- [ ] Generated memory addresses must follow realistic alignment and range constraints
- [ ] Register values must be consistent with crash type (e.g., SP must be valid stack pointer)
- [ ] Stack traces must show realistic function call sequences
- [ ] Error codes must match the diagnosed failure type

### Performance
- [ ] Crash generation must complete in under 100ms
- [ ] UI must remain responsive during AI adaptation calculations
- [ ] Page load time must be under 2 seconds on standard broadband
- [ ] Support modern browsers (Chrome, Firefox, Safari, Edge) from last 2 years

### Retro Aesthetic Authenticity
- [ ] Use monospace fonts (e.g., Courier, Consolas, IBM Plex Mono)
- [ ] Implement CRT-style color schemes (amber, green, or blue screen)
- [ ] Include ASCII art borders and decorative elements
- [ ] Add optional CRT scanline effect
- [ ] Maintain text-based interface with minimal modern UI elements

### Accessibility
- [ ] Ensure sufficient color contrast for readability
- [ ] Support keyboard navigation
- [ ] Provide text alternatives for visual elements
- [ ] Allow font size adjustment

## Constraints

### Technology Stack
- Frontend-only architecture (HTML, CSS, JavaScript/TypeScript)
- No backend server or database
- No external API calls during gameplay
- Must be deployable as static site

### Timeline
- 1 week total development time
- Must be demo-ready by end of challenge period

### Scope Limitations
- AI will generate failures, NOT solve them
- No multiplayer or social features
- No persistent leaderboards (local scores only)
- Limited to 6-8 distinct failure types
- English language only for initial release

## AI-Specific Requirements

### What the AI Will Do
- [ ] Generate crash scenarios that match player's current difficulty level
- [ ] Introduce misdirection based on player's diagnostic habits
- [ ] Adjust failure type distribution based on player performance
- [ ] Create valid but misleading red herrings in crash dumps

### What the AI Will NOT Do
- [ ] Solve or diagnose crashes (player does this)
- [ ] Use machine learning models requiring training data
- [ ] Make decisions that cannot be explained or audited
- [ ] Generate invalid or unsolvable crash scenarios
- [ ] Require server-side processing or external APIs

## Success Criteria
- [ ] Players can complete at least 10 rounds with increasing difficulty
- [ ] Adaptive system demonstrably changes crash generation after 5+ rounds
- [ ] All generated crashes are verifiable as valid and solvable
- [ ] Retro aesthetic is immediately recognizable and authentic
- [ ] Game runs smoothly on target browsers without backend
- [ ] Player model persists across browser sessions
- [ ] Tutorial successfully teaches crash dump reading to new players
