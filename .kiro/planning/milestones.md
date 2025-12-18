# planning/milestones.md

## Phase 1: Core UI & Retro Terminal Rendering
**Goal:** Establish authentic 80s/90s crash console aesthetic and basic crash display

**Key Deliverables:**
- [ ] HTML structure with terminal-style layout
- [ ] CSS retro styling (monospace fonts, green/amber text, ASCII borders)
- [ ] CRT flicker effects and scanlines (CSS-only)
- [ ] Responsive crash dump renderer (registers, memory, stack trace)
- [ ] Basic modal system for feedback

**Completion Criteria:**
- Visual authenticity matches 80s/90s crash consoles
- All crash data renders correctly in terminal format
- CSS effects work across modern browsers
- Mobile responsive without breaking retro aesthetic

## Phase 2: Crash Generation & Saboteur AI Integration
**Goal:** Implement core crash generation logic and adaptive AI system

**Key Deliverables:**
- [ ] CrashGenerator with 6 failure types (null pointer, stack overflow, etc.)
- [ ] SaboteurAI with difficulty scaling and misdirection logic
- [ ] Semantic metadata system for constraint-safe misdirection
- [ ] Red herring injection with explicit tracking
- [ ] Generation context for explainability

**Completion Criteria:**
- All crash types generate valid, internally consistent scenarios
- Misdirection never breaks crash validity
- AI adaptation is deterministic and explainable
- Comprehensive test coverage for all logic components

## Phase 3: Player Modeling & Adaptive Difficulty
**Goal:** Track player behavior and implement smooth difficulty progression

**Key Deliverables:**
- [ ] PlayerModel with diagnostic pattern tracking
- [ ] Confidence scoring per failure type
- [ ] Smooth difficulty escalation (max +1 per round)
- [ ] Weakness targeting with minimum attempt thresholds
- [ ] Local storage persistence for player data

**Completion Criteria:**
- Player preferences accurately detected after 5+ rounds
- Difficulty increases smoothly without sudden spikes
- Only targets genuinely weak areas (2+ attempts minimum)
- Player data persists across browser sessions

## Phase 4: UX Polish, CRT Effects, Keyboard Controls
**Goal:** Enhance user experience with authentic retro interactions

**Key Deliverables:**
- [ ] Keyboard shortcuts (Space to continue, R to reset)
- [ ] Enhanced CRT effects with subtle animation
- [ ] Audio feedback (optional retro beeps)
- [ ] Improved modal transitions and feedback
- [ ] Accessibility features (keyboard navigation, contrast)

**Completion Criteria:**
- All interactions work via keyboard
- CRT effects enhance immersion without causing seizures
- Meets WCAG accessibility guidelines
- Smooth animations that don't break retro feel

## Phase 5: Testing, Bug Fixes, and Deployment Readiness
**Goal:** Ensure production quality and deployment compatibility

**Key Deliverables:**
- [ ] Cross-browser testing (Chrome, Firefox, Safari, Edge)
- [ ] Performance optimization for mobile devices
- [ ] Static deployment configuration (Vercel/Netlify ready)
- [ ] Error handling and graceful degradation
- [ ] Final documentation and code cleanup

**Completion Criteria:**
- Works on all target browsers without polyfills
- Loads in under 2 seconds on 3G connection
- No runtime errors in production build
- Ready for static hosting deployment
