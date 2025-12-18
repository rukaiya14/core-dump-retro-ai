# steering/project-standards.md

## Code Organization Rules

### File Structure
- `/src/` - Core game logic (PlayerModel, SaboteurAI, CrashGenerator)
- `/scripts/` - UI layer (app.js only)
- `/styles/` - CSS styling (retro.css only)
- `/test/` - Unit tests for logic components
- `index.html` - Single page application entry point

### Module Boundaries
- **Logic modules** (`/src/`) contain no DOM references
- **UI module** (`/scripts/app.js`) contains no business logic
- **Test modules** import only from `/src/`, never from `/scripts/`
- **CSS** contains no JavaScript, only pure styling and animations

## Naming Conventions

### JavaScript
- **Classes:** PascalCase (`PlayerModel`, `SaboteurAI`)
- **Functions:** camelCase (`generateAdaptiveCrash`, `recordAttempt`)
- **Constants:** UPPER_SNAKE_CASE (`MAX_DIFFICULTY_LEVEL`)
- **Private methods:** underscore prefix (`_updateDifficulty`)
- **DOM elements:** camelCase with descriptive suffixes (`errorMessageElement`)

### CSS
- **Classes:** kebab-case (`terminal-container`, `crash-panel`)
- **IDs:** camelCase (`errorMessage`, `diagnosisButtons`)
- **CSS variables:** kebab-case with prefix (`--text-color`, `--border-color`)
- **Animation names:** kebab-case (`flicker`, `crt-scan`)

### Files
- **Logic:** kebab-case (`player-model.js`, `crash-generator.js`)
- **UI:** descriptive (`app.js`, `retro.css`)
- **Tests:** match source with `.test.js` suffix

## Read-Only UI Principle

### Prohibited in UI Layer
- Modifying crash objects after generation
- Implementing game logic or AI decisions
- Direct manipulation of PlayerModel internal state
- Business rule validation or crash verification

### Required in UI Layer
- Render crash data exactly as provided
- Collect user input and pass to logic layer
- Display feedback based on logic layer responses
- Handle DOM events and user interactions only

### Data Flow Enforcement
```javascript
// ✅ CORRECT: UI calls logic, renders result
const crash = saboteurAI.generateAdaptiveCrash();
renderCrash(crash);

// ❌ WRONG: UI modifies crash data
crash.registers.R0 = 0x12345678;
renderCrash(crash);

// ✅ CORRECT: UI passes input to logic
playerModel.recordAttempt(failureType, isCorrect, responseTime);

// ❌ WRONG: UI calculates correctness
const isCorrect = selectedType === crash.correctAnswer;
```

## Accessibility Considerations

### Keyboard Navigation
- All interactive elements must be keyboard accessible
- Tab order follows logical reading sequence
- Space bar and Enter activate buttons
- Escape key closes modals

### Visual Accessibility
- Minimum 4.5:1 contrast ratio for all text
- No information conveyed by color alone
- Text remains readable when zoomed to 200%
- Animations respect `prefers-reduced-motion`

### Screen Reader Support
- Semantic HTML elements (`<button>`, `<main>`, `<section>`)
- ARIA labels for complex UI components
- Status updates announced via `aria-live` regions
- Descriptive alt text for any visual elements

## Performance Constraints

### Loading Performance
- Total bundle size under 200KB (uncompressed)
- First paint under 1 second on 3G connection
- No external dependencies loaded at runtime
- CSS and JS files minified for production

### Runtime Performance
- Crash generation completes in under 100ms
- UI updates complete in under 16ms (60fps)
- Memory usage stays under 50MB
- No memory leaks during extended gameplay

### Mobile Optimization
- Touch targets minimum 44px × 44px
- Responsive design works on 320px width
- No horizontal scrolling required
- Battery-efficient animations only

## Retro Authenticity Rules

### Visual Constraints
- Only monospace fonts allowed
- Color palette limited to terminal colors (green, amber, white, red)
- No gradients, shadows, or modern visual effects
- ASCII art and box-drawing characters encouraged

### Interaction Patterns
- No drag-and-drop interfaces
- No hover states that require mouse
- Keyboard shortcuts match 80s/90s conventions
- Modal dialogs use terminal-style borders

### Typography Rules
- All text must be readable in monospace
- Hex values always uppercase and zero-padded
- Memory addresses aligned in columns
- Error messages use ALL CAPS for emphasis

### Prohibited Modern Elements
- No icons or emoji
- No rounded corners or smooth curves
- No animated transitions longer than 200ms
- No parallax or 3D effects

## Testing Requirements

### Unit Test Coverage
- All logic classes must have 90%+ test coverage
- All public methods must have positive and negative test cases
- Edge cases and error conditions must be tested
- No tests should depend on DOM or browser APIs

### Integration Testing
- UI rendering tests using jsdom or similar
- Player model persistence tests
- Cross-browser compatibility verification
- Performance benchmarks for crash generation

### Manual Testing Checklist
- Keyboard-only navigation works completely
- Game functions correctly with JavaScript disabled (graceful degradation)
- All text remains readable when browser zoom is 200%
- No console errors in any supported browser
