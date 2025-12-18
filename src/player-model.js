/**
 * Player Behavior Model
 * Tracks player diagnostic patterns and performance to enable adaptive difficulty
 */

export class PlayerModel {
  constructor() {
    this.diagnosticPatterns = {
      registersFirst: 0,
      memoryFirst: 0,
      stackFirst: 0,
      errorCodeFirst: 0
    };
    
    this.failureTypePerformance = {
      nullPointer: { attempts: 0, successes: 0, avgTime: 0 },
      stackOverflow: { attempts: 0, successes: 0, avgTime: 0 },
      divisionByZero: { attempts: 0, successes: 0, avgTime: 0 },
      bufferOverflow: { attempts: 0, successes: 0, avgTime: 0 },
      invalidOpcode: { attempts: 0, successes: 0, avgTime: 0 },
      segmentationFault: { attempts: 0, successes: 0, avgTime: 0 }
    };
    
    this.totalRounds = 0;
    this.correctAnswers = 0;
    this.averageResponseTime = 0;
    this.preferredDiagnosticArea = null;
    this.weakestFailureType = null;
  }

  /**
   * Record which diagnostic area the player examined first
   */
  recordDiagnosticPattern(area) {
    const validAreas = ['registersFirst', 'memoryFirst', 'stackFirst', 'errorCodeFirst'];
    if (validAreas.includes(area)) {
      this.diagnosticPatterns[area]++;
      this._updatePreferredArea();
    }
  }

  /**
   * Record player's attempt at diagnosing a failure
   */
  recordAttempt(failureType, isCorrect, responseTimeMs) {
    if (!this.failureTypePerformance[failureType]) {
      return;
    }

    const perf = this.failureTypePerformance[failureType];
    perf.attempts++;
    
    if (isCorrect) {
      perf.successes++;
      this.correctAnswers++;
    }
    
    // Update average response time
    perf.avgTime = ((perf.avgTime * (perf.attempts - 1)) + responseTimeMs) / perf.attempts;
    
    this.totalRounds++;
    this.averageResponseTime = ((this.averageResponseTime * (this.totalRounds - 1)) + responseTimeMs) / this.totalRounds;
    
    this._updateWeakestFailureType();
  }

  /**
   * Calculate confidence score for a specific failure type (0-1)
   */
  getConfidenceScore(failureType) {
    const perf = this.failureTypePerformance[failureType];
    if (!perf || perf.attempts === 0) {
      return 0.5; // Neutral confidence for untested types
    }
    
    const successRate = perf.successes / perf.attempts;
    const speedFactor = perf.avgTime < this.averageResponseTime ? 1.1 : 0.9;
    
    return Math.min(1.0, successRate * speedFactor);
  }

  /**
   * Get overall player skill level (0-1)
   */
  getSkillLevel() {
    if (this.totalRounds === 0) {
      return 0.5; // Neutral for new players
    }
    
    return this.correctAnswers / this.totalRounds;
  }

  /**
   * Determine if player has enough data for adaptation (minimum 5 rounds)
   */
  hasBaselineData() {
    return this.totalRounds >= 5;
  }

  /**
   * Get player's preferred diagnostic strategy
   */
  getPreferredDiagnosticArea() {
    return this.preferredDiagnosticArea;
  }

  /**
   * Get failure type player struggles with most
   */
  getWeakestFailureType() {
    return this.weakestFailureType;
  }

  /**
   * Get failure types sorted by player confidence (ascending)
   * Only includes types with minimum attempts for valid targeting
   */
  getFailureTypesByDifficulty(minAttempts = 2) {
    return Object.keys(this.failureTypePerformance)
      .map(type => ({
        type,
        confidence: this.getConfidenceScore(type),
        attempts: this.failureTypePerformance[type].attempts
      }))
      .filter(item => item.attempts >= minAttempts)
      .sort((a, b) => a.confidence - b.confidence);
  }

  /**
   * Reset player model (for new game or testing)
   */
  reset() {
    Object.keys(this.diagnosticPatterns).forEach(key => {
      this.diagnosticPatterns[key] = 0;
    });
    
    Object.keys(this.failureTypePerformance).forEach(key => {
      this.failureTypePerformance[key] = { attempts: 0, successes: 0, avgTime: 0 };
    });
    
    this.totalRounds = 0;
    this.correctAnswers = 0;
    this.averageResponseTime = 0;
    this.preferredDiagnosticArea = null;
    this.weakestFailureType = null;
  }

  /**
   * Serialize to JSON for storage
   */
  toJSON() {
    return {
      diagnosticPatterns: this.diagnosticPatterns,
      failureTypePerformance: this.failureTypePerformance,
      totalRounds: this.totalRounds,
      correctAnswers: this.correctAnswers,
      averageResponseTime: this.averageResponseTime,
      preferredDiagnosticArea: this.preferredDiagnosticArea,
      weakestFailureType: this.weakestFailureType
    };
  }

  /**
   * Deserialize from JSON
   */
  static fromJSON(data) {
    const model = new PlayerModel();
    Object.assign(model, data);
    return model;
  }

  // Private methods

  _updatePreferredArea() {
    let maxCount = 0;
    let preferred = null;
    
    Object.entries(this.diagnosticPatterns).forEach(([area, count]) => {
      if (count > maxCount) {
        maxCount = count;
        preferred = area;
      }
    });
    
    this.preferredDiagnosticArea = preferred;
  }

  _updateWeakestFailureType() {
    let lowestConfidence = 1.0;
    let weakest = null;
    
    Object.keys(this.failureTypePerformance).forEach(type => {
      const confidence = this.getConfidenceScore(type);
      const attempts = this.failureTypePerformance[type].attempts;
      
      // Only consider types with at least 2 attempts
      if (attempts >= 2 && confidence < lowestConfidence) {
        lowestConfidence = confidence;
        weakest = type;
      }
    });
    
    this.weakestFailureType = weakest;
  }
}
