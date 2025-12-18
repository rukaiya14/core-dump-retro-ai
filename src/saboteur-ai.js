/**
 * Saboteur AI - Adaptive Failure Generation System
 * Generates increasingly challenging crash scenarios based on player behavior
 */

import { CrashGenerator } from './crash-generator.js';

export class SaboteurAI {
  constructor(playerModel) {
    this.playerModel = playerModel;
    this.crashGenerator = new CrashGenerator();
    this.difficultyLevel = 1; // 1-5 scale
    this.misdirectionIntensity = 0; // 0-1 scale
    this.previousDifficultyLevel = 1; // Track previous level for smooth transitions
  }

  /**
   * Generate next crash scenario adapted to player behavior
   */
  generateAdaptiveCrash() {
    // Update difficulty based on player performance
    this._updateDifficulty();
    
    // Select failure type based on player weaknesses
    const failureType = this._selectFailureType();
    
    // Generate base crash scenario
    const crash = this.crashGenerator.generate(failureType);
    
    // Initialize misdirection tracking
    crash.misdirection = {
      applied: false,
      targetedArea: null,
      redHerrings: [],
      reason: null
    };
    
    // Apply adaptive misdirection if player has baseline data
    if (this.playerModel.hasBaselineData()) {
      this._applyMisdirection(crash);
      this._addRedHerrings(crash);
      
      // Set applied = true only if actual misdirection was injected
      crash.misdirection.applied = crash.misdirection.redHerrings.length > 0;
      
      if (crash.misdirection.applied) {
        crash.misdirection.reason = `Targeted ${crash.misdirection.targetedArea || 'general'} with ${crash.misdirection.redHerrings.length} red herring(s)`;
      }
    }
    
    // Add generation metadata for explainability
    crash.generationContext = this._buildGenerationContext(failureType);
    
    return crash;
  }

  /**
   * Update difficulty level based on player skill (smooth continuous scaling)
   * Clamps difficulty changes to max +1 per round to prevent sudden spikes
   */
  _updateDifficulty() {
    const skillLevel = this.playerModel.getSkillLevel();
    const rounds = this.playerModel.totalRounds;
    
    // Smooth difficulty scaling: combines skill and experience
    // Skill contributes 70%, experience contributes 30%
    const skillComponent = skillLevel * 0.7;
    const experienceComponent = Math.min(1.0, rounds / 20) * 0.3;
    const combinedFactor = skillComponent + experienceComponent;
    
    // Map to target difficulty level 1-5
    const targetDifficulty = Math.max(1, Math.min(5, Math.ceil(combinedFactor * 5)));
    
    // Clamp difficulty increase to +1 per round (prevent sudden spikes)
    // Allow immediate decreases if player struggles
    if (targetDifficulty > this.previousDifficultyLevel) {
      this.difficultyLevel = Math.min(targetDifficulty, this.previousDifficultyLevel + 1);
    } else {
      this.difficultyLevel = targetDifficulty;
    }
    
    // Store for next round
    this.previousDifficultyLevel = this.difficultyLevel;
    
    // Misdirection intensity scales smoothly from 0 to 0.85
    // Only applies after baseline data (5+ rounds)
    if (rounds >= 5) {
      this.misdirectionIntensity = Math.min(0.85, combinedFactor * 0.85);
    } else {
      this.misdirectionIntensity = 0;
    }
  }

  /**
   * Select failure type to challenge player
   * Only targets genuinely weak areas with sufficient data
   */
  _selectFailureType() {
    if (!this.playerModel.hasBaselineData()) {
      // Random selection for new players
      this.lastSelectionReason = 'random_new_player';
      return this._getRandomFailureType();
    }
    
    // Get failure types with minimum 2 attempts for valid targeting
    const failuresByDifficulty = this.playerModel.getFailureTypesByDifficulty(2);
    
    // If no sufficiently tested types, fall back to random
    if (failuresByDifficulty.length === 0) {
      this.lastSelectionReason = 'random_insufficient_data';
      return this._getRandomFailureType();
    }
    
    // 70% chance to target weak areas, 30% random for variety
    if (Math.random() < 0.7) {
      // Select from bottom 50% of player's confidence (genuinely weak areas)
      const weakTypes = failuresByDifficulty.slice(0, Math.ceil(failuresByDifficulty.length / 2));
      const selected = weakTypes[Math.floor(Math.random() * weakTypes.length)];
      this.lastSelectionReason = `targeting_weakness_${selected.type}`;
      return selected.type;
    } else {
      this.lastSelectionReason = 'random_variety';
      return this._getRandomFailureType();
    }
  }

  /**
   * Apply misdirection based on player's diagnostic patterns
   * Ensures misdirection never contradicts crash validity
   */
  _applyMisdirection(crash) {
    const preferredArea = this.playerModel.getPreferredDiagnosticArea();
    
    if (!preferredArea || this.misdirectionIntensity === 0) {
      return;
    }
    
    crash.misdirection.targetedArea = preferredArea;
    
    // Add misleading but valid data to player's preferred diagnostic area
    switch (preferredArea) {
      case 'registersFirst':
        this._addRegisterMisdirection(crash);
        break;
      case 'memoryFirst':
        this._addMemoryMisdirection(crash);
        break;
      case 'stackFirst':
        this._addStackMisdirection(crash);
        break;
      case 'errorCodeFirst':
        this._addErrorCodeMisdirection(crash);
        break;
    }
  }

  /**
   * Add misleading register values (constraint-safe)
   * Only modifies non-causal registers to preserve crash validity
   */
  _addRegisterMisdirection(crash) {
    // Identify causal registers that must not be modified
    const causalRegisters = this._getCausalRegisters(crash);
    
    // Add suspicious-looking but valid register values in non-causal registers
    if (crash.failureType !== 'nullPointer' && 
        !causalRegisters.includes('R7') && 
        Math.random() < this.misdirectionIntensity) {
      crash.registers.R7 = 0x00000010; // Low address, but not null
      crash.misdirection.redHerrings.push({
        type: 'register',
        location: 'R7',
        value: 0x00000010,
        description: 'Low address that resembles null pointer'
      });
    }
    
    // Add register that looks like it could cause division by zero
    if (crash.failureType !== 'divisionByZero' && 
        !causalRegisters.includes('R3') && 
        Math.random() < this.misdirectionIntensity) {
      crash.registers.R3 = 0x00000000; // Zero in non-divisor register
      crash.misdirection.redHerrings.push({
        type: 'register',
        location: 'R3',
        value: 0x00000000,
        description: 'Zero value in non-causal register'
      });
    }
  }

  /**
   * Add misleading memory patterns (constraint-safe)
   * Only modifies non-relevant memory locations
   */
  _addMemoryMisdirection(crash) {
    // Find non-relevant memory locations for safe misdirection
    const nonRelevantIndices = crash.memory
      .map((m, idx) => ({ idx, isRelevant: m.isRelevant }))
      .filter(item => !item.isRelevant)
      .map(item => item.idx);
    
    if (nonRelevantIndices.length === 0) return;
    
    // Inject suspicious patterns in non-critical memory locations
    if (Math.random() < this.misdirectionIntensity) {
      const idx = nonRelevantIndices[Math.floor(Math.random() * nonRelevantIndices.length)];
      const addr = crash.memory[idx].address;
      crash.memory[idx].value = 0xDEADBEEF;
      crash.misdirection.redHerrings.push({
        type: 'memory',
        location: `0x${addr.toString(16).toUpperCase().padStart(8, '0')}`,
        value: 0xDEADBEEF,
        description: 'Classic suspicious pattern in non-causal location'
      });
    }
    
    // Add null bytes in non-critical locations
    if (crash.failureType !== 'nullPointer' && 
        Math.random() < this.misdirectionIntensity &&
        nonRelevantIndices.length > 1) {
      const idx = nonRelevantIndices[Math.floor(Math.random() * nonRelevantIndices.length)];
      const addr = crash.memory[idx].address;
      crash.memory[idx].value = 0x00000000;
      crash.misdirection.redHerrings.push({
        type: 'memory',
        location: `0x${addr.toString(16).toUpperCase().padStart(8, '0')}`,
        value: 0x00000000,
        description: 'Null bytes in non-causal memory location'
      });
    }
  }

  /**
   * Add misleading stack patterns (constraint-safe)
   * Only extends stack for non-overflow crashes
   */
  _addStackMisdirection(crash) {
    // Add deep call stack that looks suspicious but is valid
    if (crash.failureType !== 'stackOverflow' && Math.random() < this.misdirectionIntensity) {
      // Extend stack trace with valid but numerous frames
      const extraFrames = Math.floor(this.misdirectionIntensity * 5);
      const addedFrames = [];
      
      for (let i = 0; i < extraFrames; i++) {
        const frame = {
          function: `helper_${i}`,
          address: 0x00400000 + (i * 0x100),
          isRelevant: false
        };
        crash.stackTrace.push(frame);
        addedFrames.push(frame.function);
      }
      
      if (addedFrames.length > 0) {
        crash.misdirection.redHerrings.push({
          type: 'stack',
          location: 'stackTrace',
          value: addedFrames.length,
          description: `Added ${addedFrames.length} deep stack frames that look suspicious but are valid`
        });
      }
    }
  }

  /**
   * Add misleading error code hints (constraint-safe)
   * Adds secondary warnings that don't contradict primary error
   */
  _addErrorCodeMisdirection(crash) {
    // Add secondary error code that could suggest different failure
    if (Math.random() < this.misdirectionIntensity) {
      const secondaryCode = this._getPlausibleSecondaryError(crash.failureType);
      crash.secondaryErrorCode = secondaryCode;
      crash.misdirection.redHerrings.push({
        type: 'errorCode',
        location: 'secondaryErrorCode',
        value: secondaryCode,
        description: 'Secondary warning that suggests alternative failure mode'
      });
    }
  }

  /**
   * Add red herrings to increase difficulty
   * Explicitly annotated and tracked for explainability
   * Avoids mutating core crash structures - uses annotation tracking instead
   */
  _addRedHerrings(crash) {
    const numHerrings = Math.floor(this.difficultyLevel * this.misdirectionIntensity);
    
    for (let i = 0; i < numHerrings; i++) {
      const herringType = Math.floor(Math.random() * 3);
      
      switch (herringType) {
        case 0:
          // Track suspicious annotation for stack trace (non-relevant frames only)
          const nonRelevantFrames = crash.stackTrace
            .map((frame, idx) => ({ frame, idx }))
            .filter(item => !item.frame.isRelevant);
          
          if (nonRelevantFrames.length > 0) {
            const selected = nonRelevantFrames[Math.floor(Math.random() * nonRelevantFrames.length)];
            const frameAddr = crash.stackTrace[selected.idx].address;
            
            crash.misdirection.redHerrings.push({
              type: 'annotation',
              location: `stackTrace[${selected.idx}]`,
              targetAddress: frameAddr,
              targetFunction: crash.stackTrace[selected.idx].function,
              value: 'SUSPICIOUS',
              description: 'Suspicious annotation on non-causal stack frame',
              renderHint: 'append_to_frame'
            });
          }
          break;
        case 1:
          // Track warning flag (no mutation needed - UI renders from redHerrings)
          crash.misdirection.redHerrings.push({
            type: 'flag',
            location: 'flags.WARNING',
            value: true,
            description: 'Generic warning flag unrelated to actual failure',
            renderHint: 'display_as_flag'
          });
          break;
        case 2:
          // Track misleading memory annotation (non-relevant locations only)
          const nonRelevantMem = crash.memory
            .map((mem, idx) => ({ mem, idx }))
            .filter(item => !item.mem.isRelevant);
          
          if (nonRelevantMem.length > 0) {
            const selected = nonRelevantMem[Math.floor(Math.random() * nonRelevantMem.length)];
            const memAddr = crash.memory[selected.idx].address;
            
            crash.misdirection.redHerrings.push({
              type: 'annotation',
              location: `memory[0x${memAddr.toString(16).toUpperCase()}]`,
              targetAddress: memAddr,
              value: 'POTENTIAL ISSUE',
              description: 'Misleading annotation on non-causal memory location',
              renderHint: 'append_to_memory'
            });
          }
          break;
      }
    }
  }

  /**
   * Get random failure type
   */
  _getRandomFailureType() {
    const types = ['nullPointer', 'stackOverflow', 'divisionByZero', 
                   'bufferOverflow', 'invalidOpcode', 'segmentationFault'];
    return types[Math.floor(Math.random() * types.length)];
  }

  /**
   * Get plausible secondary error for misdirection
   */
  _getPlausibleSecondaryError(primaryFailure) {
    const errorMap = {
      nullPointer: 'WARN_UNINITIALIZED_VAR',
      stackOverflow: 'WARN_DEEP_RECURSION',
      divisionByZero: 'WARN_ARITHMETIC_EXCEPTION',
      bufferOverflow: 'WARN_BOUNDS_CHECK',
      invalidOpcode: 'WARN_DEPRECATED_INSTRUCTION',
      segmentationFault: 'WARN_MEMORY_ACCESS'
    };
    
    return errorMap[primaryFailure] || 'WARN_GENERAL';
  }

  /**
   * Get current adaptation status for display
   */
  getAdaptationStatus() {
    return {
      difficultyLevel: this.difficultyLevel,
      misdirectionIntensity: this.misdirectionIntensity,
      targetingWeakness: this.playerModel.getWeakestFailureType(),
      hasBaseline: this.playerModel.hasBaselineData(),
      playerSkill: this.playerModel.getSkillLevel()
    };
  }

  /**
   * Identify causal registers that must not be modified for crash validity
   * Relies on semantic metadata first (guaranteed by CrashGenerator contract)
   */
  _getCausalRegisters(crash) {
    // Semantic metadata is guaranteed by CrashGenerator contract
    // This method should always use it as the primary source
    if (crash.semanticMetadata && crash.semanticMetadata.causalRegisters) {
      return crash.semanticMetadata.causalRegisters;
    }
    
    // Defensive fallback (should never be reached with proper CrashGenerator)
    console.warn('Missing semanticMetadata.causalRegisters - using fallback logic');
    
    const causal = ['PC', 'SP']; // Always causal
    
    switch (crash.failureType) {
      case 'nullPointer':
        causal.push('R0');
        break;
      case 'divisionByZero':
        causal.push('R0', 'R1');
        break;
      case 'bufferOverflow':
        causal.push('R0', 'R1');
        break;
      case 'segmentationFault':
        causal.push('R0');
        break;
    }
    
    return causal;
  }

  /**
   * Build generation context for explainability
   * Provides reasoning for why this crash was generated
   */
  _buildGenerationContext(failureType) {
    const context = {
      failureType,
      selectionReason: this.lastSelectionReason || 'random',
      difficultyLevel: this.difficultyLevel,
      misdirectionIntensity: this.misdirectionIntensity,
      playerSkill: this.playerModel.getSkillLevel(),
      playerRounds: this.playerModel.totalRounds,
      targetedDiagnosticArea: this.playerModel.getPreferredDiagnosticArea(),
      weakestFailureType: this.playerModel.getWeakestFailureType()
    };
    
    // Build human-readable explanation
    const explanations = [];
    
    if (this.lastSelectionReason?.startsWith('targeting_weakness')) {
      explanations.push(`Selected ${failureType} because it's one of your weaker areas`);
    } else if (this.lastSelectionReason === 'random_new_player') {
      explanations.push('Random selection for new player baseline');
    } else if (this.lastSelectionReason === 'random_insufficient_data') {
      explanations.push('Random selection due to insufficient performance data');
    } else {
      explanations.push('Random selection for variety');
    }
    
    if (this.misdirectionIntensity > 0) {
      explanations.push(`Misdirection applied at ${(this.misdirectionIntensity * 100).toFixed(0)}% intensity`);
      
      if (context.targetedDiagnosticArea) {
        const areaNames = {
          registersFirst: 'register values',
          memoryFirst: 'memory dump',
          stackFirst: 'stack trace',
          errorCodeFirst: 'error codes'
        };
        explanations.push(`Targeted your preference for checking ${areaNames[context.targetedDiagnosticArea]} first`);
      }
    }
    
    explanations.push(`Difficulty level ${this.difficultyLevel}/5 based on ${(context.playerSkill * 100).toFixed(0)}% success rate`);
    
    context.explanation = explanations.join('. ');
    
    return context;
  }
}
