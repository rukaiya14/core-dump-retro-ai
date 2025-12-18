/**
 * CORE DUMP - Frontend Application
 * Retro terminal UI that consumes existing Saboteur AI logic
 * 
 * This file is a READ-ONLY renderer and input collector.
 * All game intelligence remains in the existing logic files.
 */

import { PlayerModel } from '../src/player-model.js';
import { SaboteurAI } from '../src/saboteur-ai.js';

// ============================================================================
// GAME STATE (initialized from existing logic)
// ============================================================================

let playerModel = null;
let saboteurAI = null;
let currentCrash = null;
let roundStartTime = 0;

// ============================================================================
// INITIALIZATION
// ============================================================================

function initGame() {
  // Initialize existing logic components (no modification)
  playerModel = new PlayerModel();
  saboteurAI = new SaboteurAI(playerModel);
  
  // Generate first crash
  startNewRound();
  
  // Setup event listeners
  setupEventListeners();
}

// ============================================================================
// GAME LOOP
// ============================================================================

function startNewRound() {
  // Generate adaptive crash using existing Saboteur AI
  currentCrash = saboteurAI.generateAdaptiveCrash();
  roundStartTime = Date.now();
  
  // Render crash to UI (read-only)
  renderCrash(currentCrash);
  renderAIStatus();
  
  // Enable diagnosis buttons
  enableDiagnosisButtons();
  
  // Clear previous feedback
  document.getElementById('feedback').textContent = '';
  document.getElementById('feedback').className = 'feedback-message';
}

// ============================================================================
// RENDERING FUNCTIONS (Read-Only - No Logic Mutation)
// ============================================================================

function renderCrash(crash) {
  // Render error message
  document.getElementById('errorMessage').textContent =
  crash.publicMessage || 'SYSTEM FAULT DETECTED';
  
  // Render registers
  renderRegisters(crash.registers);
  
  // Render memory dump
  renderMemory(crash.memory);
  
  // Render stack trace
  renderStackTrace(crash.stackTrace);
}

function renderRegisters(registers) {
  const container = document.getElementById('registers');
  container.innerHTML = '';
  
  Object.entries(registers).forEach(([name, value]) => {
    const item = document.createElement('div');
    item.className = 'register-item';
    
    const nameSpan = document.createElement('span');
    nameSpan.className = 'register-name';
    nameSpan.textContent = name + ':';
    
    const valueSpan = document.createElement('span');
    valueSpan.className = 'register-value';
    valueSpan.textContent = '0x' + value.toString(16).toUpperCase().padStart(8, '0');
    
    item.appendChild(nameSpan);
    item.appendChild(valueSpan);
    container.appendChild(item);
  });
}

function renderMemory(memory) {
  const container = document.getElementById('memoryDump');
  container.innerHTML = '';
  
  memory.forEach(mem => {
    const row = document.createElement('div');
    row.className = 'memory-row';
    
    const addr = document.createElement('span');
    addr.className = 'memory-address';
    addr.textContent = '0x' + mem.address.toString(16).toUpperCase().padStart(8, '0') + ':';
    
    const val = document.createElement('span');
    val.className = 'memory-value';
    val.textContent = '0x' + mem.value.toString(16).toUpperCase().padStart(8, '0');
    
    row.appendChild(addr);
    row.appendChild(val);
    
    // Render misdirection annotations from redHerrings (not from mutated memory)
    if (currentCrash.misdirection && currentCrash.misdirection.redHerrings) {
      const herring = currentCrash.misdirection.redHerrings.find(
        h => h.type === 'annotation' && 
             h.renderHint === 'append_to_memory' && 
             h.targetAddress === mem.address
      );
      
      if (herring) {
        const annotation = document.createElement('span');
        annotation.className = 'memory-annotation';
        annotation.textContent = `[${herring.value}]`;
        row.appendChild(annotation);
      }
    }
    
    container.appendChild(row);
  });
}

function renderStackTrace(stackTrace) {
  const container = document.getElementById('stackTrace');
  container.innerHTML = '';
  
  stackTrace.forEach((frame, idx) => {
    const frameDiv = document.createElement('div');
    frameDiv.className = 'stack-frame';
    if (frame.isRelevant) {
      frameDiv.classList.add('relevant');
    }
    
    const funcSpan = document.createElement('span');
    funcSpan.className = 'stack-function';
    funcSpan.textContent = frame.function;
    
    const addrSpan = document.createElement('span');
    addrSpan.className = 'stack-address';
    addrSpan.textContent = '@ 0x' + frame.address.toString(16).toUpperCase().padStart(8, '0');
    
    frameDiv.appendChild(funcSpan);
    frameDiv.appendChild(addrSpan);
    
    // Render misdirection annotations from redHerrings (not from mutated stack)
    if (currentCrash.misdirection && currentCrash.misdirection.redHerrings) {
      const herring = currentCrash.misdirection.redHerrings.find(
        h => h.type === 'annotation' && 
             h.renderHint === 'append_to_frame' && 
             h.targetFunction === frame.function
      );
      
      if (herring) {
        const note = document.createElement('span');
        note.className = 'stack-note';
        note.textContent = `[${herring.value}]`;
        frameDiv.appendChild(note);
      }
    }
    
    container.appendChild(frameDiv);
  });
}

function renderAIStatus() {
  // Get adaptation status from Saboteur AI (read-only)
  const status = saboteurAI.getAdaptationStatus();
  
  // Update stats display
  document.getElementById('roundNumber').textContent = playerModel.totalRounds;
  document.getElementById('score').textContent = 
    `${playerModel.correctAnswers}/${playerModel.totalRounds}`;
  document.getElementById('difficulty').textContent = 
    `${status.difficultyLevel}/5`;
  document.getElementById('misdirection').textContent = 
    `${(status.misdirectionIntensity * 100).toFixed(0)}%`;
  
  // Display red herrings count from current crash
  const redHerringCount = currentCrash.misdirection ? 
    currentCrash.misdirection.redHerrings.length : 0;
  document.getElementById('redHerrings').textContent = redHerringCount;
  
  // Display AI explanation from generation context
  if (currentCrash.generationContext && currentCrash.generationContext.explanation) {
    document.getElementById('aiExplanation').textContent = 
      currentCrash.generationContext.explanation;
  } else {
    document.getElementById('aiExplanation').textContent = 
      'Generating adaptive crash scenario...';
  }
}

// ============================================================================
// USER INTERACTION (Input Collection Only)
// ============================================================================

function setupEventListeners() {
  // Diagnosis button clicks
  const buttons = document.querySelectorAll('.diagnosis-btn');
  buttons.forEach(btn => {
    btn.addEventListener('click', () => handleDiagnosis(btn.dataset.type));
  });
  
  // Continue button in modal
  document.getElementById('continueBtn').addEventListener('click', closeModalAndContinue);
  
  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if (e.key === ' ' || e.key === 'Spacebar') {
      e.preventDefault();
      if (!document.getElementById('resultModal').classList.contains('hidden')) {
        closeModalAndContinue();
      }
    } else if (e.key === 'r' || e.key === 'R') {
      resetGame();
    }
  });
}

function handleDiagnosis(selectedType) {
  // Calculate response time
  const responseTime = Date.now() - roundStartTime;
  
  // Evaluate correctness (read from crash object)
  const isCorrect = selectedType === currentCrash.correctAnswer;
  
  // Record diagnostic pattern (which area player examined first)
  // For simplicity, we'll track based on scroll position or assume registers first
  // In a full implementation, you'd track actual user interaction
  const diagnosticArea = 'registersFirst'; // Simplified assumption
  playerModel.recordDiagnosticPattern(diagnosticArea);
  
  // Record attempt in PlayerModel (this updates the model for next round)
  playerModel.recordAttempt(currentCrash.failureType, isCorrect, responseTime);
  
  // Disable buttons during feedback
  disableDiagnosisButtons();
  
  // Show result modal
  showResultModal(isCorrect, currentCrash);
}

function showResultModal(isCorrect, crash) {
  const modal = document.getElementById('resultModal');
  const header = document.getElementById('modalHeader');
  const body = document.getElementById('modalBody');
  
  if (isCorrect) {
    header.textContent = '✓ CORRECT DIAGNOSIS';
    header.style.color = '#00ff00';
    body.innerHTML = `
      <p><strong>Failure Type:</strong> ${formatFailureType(crash.failureType)}</p>
      <p><strong>Explanation:</strong> ${crash.explanation}</p>
      <p style="margin-top: 15px; color: #00ff00;">
        Your diagnostic skills are improving!
      </p>
    `;
  } else {
    header.textContent = '✗ INCORRECT DIAGNOSIS';
    header.style.color = '#ff0000';
    body.innerHTML = `
      <p><strong>Explanation:</strong> ${crash.explanation}</p>
      <p style="margin-top: 15px; color: #ffaa00;">
        Review registers, memory, and stack trace more carefully.
      </p>
    `;
  }

  modal.classList.remove('hidden');
}

function closeModalAndContinue() {
  document.getElementById('resultModal').classList.add('hidden');
  startNewRound();
}

function enableDiagnosisButtons() {
  const buttons = document.querySelectorAll('.diagnosis-btn');
  buttons.forEach(btn => btn.disabled = false);
}

function disableDiagnosisButtons() {
  const buttons = document.querySelectorAll('.diagnosis-btn');
  buttons.forEach(btn => btn.disabled = true);
}

function resetGame() {
  if (confirm('Reset game and clear all progress?')) {
    playerModel.reset();
    saboteurAI = new SaboteurAI(playerModel);
    startNewRound();
  }
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

function formatFailureType(type) {
  const names = {
    nullPointer: 'NULL POINTER DEREFERENCE',
    stackOverflow: 'STACK OVERFLOW',
    divisionByZero: 'DIVISION BY ZERO',
    bufferOverflow: 'BUFFER OVERFLOW',
    invalidOpcode: 'INVALID OPCODE',
    segmentationFault: 'SEGMENTATION FAULT'
  };
  return names[type] || type.toUpperCase();
}

// ============================================================================
// START APPLICATION
// ============================================================================

// Initialize game when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initGame);
} else {
  initGame();
}
