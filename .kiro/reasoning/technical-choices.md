# reasoning/technical-choices.md

## Vanilla JavaScript Instead of Frameworks

**Decision:** Use vanilla JavaScript with ES modules instead of React/Vue/Angular

**Reasoning:**
- **Retro Authenticity:** Modern frameworks introduce UI patterns that conflict with 80s/90s terminal aesthetics
- **Bundle Size:** Vanilla JS keeps the entire game under 100KB for fast loading
- **Direct DOM Control:** Terminal rendering requires precise control over text layout and styling
- **No Build Complexity:** Static deployment without transpilation or bundling steps
- **Learning Focus:** Game logic is the complexity, not framework abstractions

## ES Modules for Code Organization

**Decision:** Use native ES modules instead of CommonJS or bundlers

**Reasoning:**
- **Browser Native:** Modern browsers support ES modules without polyfills
- **Clear Dependencies:** Import/export statements make module relationships explicit
- **Static Analysis:** Easier to verify that UI doesn't import business logic inappropriately
- **Development Speed:** No build step required during development
- **Future Proof:** Aligns with web standards direction

## CSS-Only CRT Effects

**Decision:** Implement CRT scanlines and flicker effects using pure CSS animations

**Reasoning:**
- **Performance:** CSS animations use GPU acceleration, JavaScript would be CPU-bound
- **Accessibility:** CSS respects `prefers-reduced-motion` media queries automatically
- **Simplicity:** No JavaScript timing or canvas manipulation required
- **Compatibility:** Works across all modern browsers without feature detection
- **Maintainability:** Visual effects isolated from game logic

## Separation of Logic and Rendering

**Decision:** Strict separation where UI is read-only renderer, logic is pure functions

**Reasoning:**
- **Testability:** Game logic can be unit tested without DOM dependencies
- **Explainability:** All AI decisions are traceable without UI state interference
- **Debugging:** Crash generation can be verified independently of rendering
- **Modularity:** Logic components can be reused in different contexts (CLI, tests, etc.)
- **Code Review:** Clear boundaries make it obvious when someone violates separation

## No Backend Dependency

**Decision:** Client-side only architecture with localStorage persistence

**Reasoning:**
- **Deployment Simplicity:** Static hosting (Vercel, Netlify, GitHub Pages) without server setup
- **Privacy:** Player data never leaves their browser
- **Offline Capability:** Game works without internet connection after initial load
- **Cost:** Zero ongoing hosting costs for server infrastructure
- **Hackathon Ready:** Can be deployed instantly without backend provisioning

## Deterministic-but-Adaptive AI Behavior

**Decision:** Rule-based AI with transparent algorithms instead of machine learning

**Reasoning:**
- **Explainability:** Every AI decision can be traced to specific player behaviors
- **Reproducibility:** Same player patterns always produce same adaptations
- **No Training Data:** Works immediately without requiring ML datasets
- **Debuggability:** AI behavior can be verified through unit tests
- **Educational Value:** Players can understand how the system adapts to them

## Semantic Metadata for Constraint Safety

**Decision:** CrashGenerator includes explicit metadata about which registers/memory are causal

**Reasoning:**
- **Misdirection Safety:** AI can inject red herrings without breaking crash validity
- **Maintainability:** Adding new failure types doesn't require updating misdirection logic
- **Verification:** Crash correctness can be validated against metadata
- **Explicitness:** No hidden assumptions about which data is critical

## Monospace Typography and Terminal Aesthetics

**Decision:** IBM Plex Mono font with strict terminal-style layout constraints

**Reasoning:**
- **Historical Accuracy:** Matches actual 80s/90s crash console appearance
- **Readability:** Monospace ensures hex dumps and memory addresses align properly
- **Nostalgia Factor:** Triggers recognition in developers who experienced real crash consoles
- **Accessibility:** High contrast green-on-black text is readable for most users
- **Consistency:** Prevents modern UI elements from breaking immersion

## Local Storage Over Cookies

**Decision:** Use localStorage for player data persistence instead of cookies

**Reasoning:**
- **Capacity:** localStorage supports larger data than cookies (5MB vs 4KB)
- **Performance:** No automatic HTTP header transmission overhead
- **Security:** Data stays client-side, no CSRF concerns
- **API Simplicity:** Synchronous read/write operations
- **Privacy Compliance:** No server-side data collection concerns
