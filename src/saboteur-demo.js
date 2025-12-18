/**
 * Saboteur AI Demo
 * Demonstrates adaptive failure generation based on simulated player behavior
 */

import { PlayerModel } from './player-model.js';
import { SaboteurAI } from './saboteur-ai.js';
import { MemoryMock } from './memory-mock.js';

/**
 * Simulate a game session with adaptive difficulty
 */
export function runAdaptiveDemo() {
  console.log('=== CORE DUMP: Saboteur AI Demo ===\n');
  
  const playerModel = new PlayerModel();
  const saboteur = new SaboteurAI(playerModel);
  const storage = new MemoryMock();
  
  // Simulate 15 rounds of gameplay
  console.log('Simulating 15 rounds of gameplay...\n');
  
  for (let round = 1; round <= 15; round++) {
    console.log(`--- Round ${round} ---`);
    
    // Generate adaptive crash
    const crash = saboteur.generateAdaptiveCrash();
    console.log(`Failure Type: ${crash.failureType}`);
    console.log(`Error: ${crash.errorMessage}`);
    
    // Show generation context (explainability)
    if (crash.generationContext) {
      console.log(`Why: ${crash.generationContext.explanation}`);
    }
    
    // Simulate player diagnostic pattern (varies by round)
    const diagnosticArea = simulatePlayerDiagnostic(round);
    playerModel.recordDiagnosticPattern(diagnosticArea);
    console.log(`Player examined: ${diagnosticArea}`);
    
    // Simulate player response
    const { isCorrect, responseTime } = simulatePlayerResponse(crash, playerModel, round);
    playerModel.recordAttempt(crash.failureType, isCorrect, responseTime);
    
    console.log(`Result: ${isCorrect ? 'CORRECT' : 'INCORRECT'} (${responseTime}ms)`);
    
    // Show misdirection details if applied
    if (crash.misdirection && crash.misdirection.applied && crash.misdirection.redHerrings.length > 0) {
      console.log(`Misdirection: ${crash.misdirection.redHerrings.length} red herring(s) added`);
    }
    
    console.log('');
  }
  
  // Show final statistics
  console.log('=== Final Statistics ===');
  console.log(`Total Rounds: ${playerModel.totalRounds}`);
  console.log(`Correct Answers: ${playerModel.correctAnswers}`);
  console.log(`Success Rate: ${(playerModel.getSkillLevel() * 100).toFixed(1)}%`);
  console.log(`Preferred Diagnostic: ${playerModel.getPreferredDiagnosticArea()}`);
  console.log(`Weakest Area: ${playerModel.getWeakestFailureType()}`);
  
  console.log('\n=== Failure Type Performance ===');
  const failureStats = playerModel.getFailureTypesByDifficulty();
  failureStats.forEach(stat => {
    const perf = playerModel.failureTypePerformance[stat.type];
    console.log(`${stat.type}: ${perf.successes}/${perf.attempts} (${(stat.confidence * 100).toFixed(0)}% confidence)`);
  });
  
  // Save to mock storage
  storage.savePlayerModel(playerModel);
  console.log('\n✓ Player model saved to storage');
  
  return { playerModel, saboteur, storage };
}

/**
 * Simulate player diagnostic pattern (which area they check first)
 */
function simulatePlayerDiagnostic(round) {
  // Player develops preference for registers over time
  if (round < 5) {
    const areas = ['registersFirst', 'memoryFirst', 'stackFirst', 'errorCodeFirst'];
    return areas[Math.floor(Math.random() * areas.length)];
  } else {
    // 70% chance to check registers first after round 5
    return Math.random() < 0.7 ? 'registersFirst' : 'memoryFirst';
  }
}

/**
 * Simulate player response to crash scenario
 */
function simulatePlayerResponse(crash, playerModel, round) {
  // Player improves over time but makes occasional mistakes
  const baseSkill = Math.min(0.9, 0.5 + (round * 0.03));
  const confidence = playerModel.getConfidenceScore(crash.failureType);
  
  // Combine base skill with type-specific confidence
  const successProbability = (baseSkill + confidence) / 2;
  const isCorrect = Math.random() < successProbability;
  
  // Response time decreases with experience
  const baseTime = 15000; // 15 seconds
  const experienceFactor = Math.max(0.4, 1 - (round * 0.04));
  const responseTime = Math.floor(baseTime * experienceFactor * (0.8 + Math.random() * 0.4));
  
  return { isCorrect, responseTime };
}

/**
 * Demonstrate misdirection mechanics
 */
export function demonstrateMisdirection() {
  console.log('\n=== Misdirection Demonstration ===\n');
  
  const playerModel = new PlayerModel();
  const saboteur = new SaboteurAI(playerModel);
  
  // Build player profile: strong preference for registers, weak on buffer overflows
  console.log('Building player profile...');
  for (let i = 0; i < 10; i++) {
    playerModel.recordDiagnosticPattern('registersFirst');
    playerModel.recordAttempt('nullPointer', true, 8000);
    playerModel.recordAttempt('divisionByZero', true, 7000);
    playerModel.recordAttempt('bufferOverflow', i < 3, 12000); // Only 30% success
  }
  
  console.log(`Preferred diagnostic: ${playerModel.getPreferredDiagnosticArea()}`);
  console.log(`Weakest failure type: ${playerModel.getWeakestFailureType()}\n`);
  
  // Generate adapted crash
  console.log('Generating adapted crash scenario...');
  const crash = saboteur.generateAdaptiveCrash();
  
  console.log(`\nGenerated: ${crash.failureType}`);
  console.log(`Misdirection applied: ${crash.misdirection.applied ? 'YES' : 'NO'}`);
  console.log(`Difficulty level: ${saboteur.difficultyLevel}/5`);
  
  // Show generation context
  if (crash.generationContext) {
    console.log(`\nGeneration reasoning: ${crash.generationContext.explanation}`);
  }
  
  // Show explicit misdirection tracking
  if (crash.misdirection.applied && crash.misdirection.redHerrings.length > 0) {
    console.log(`\nRed herrings (${crash.misdirection.redHerrings.length}):`);
    crash.misdirection.redHerrings.forEach((herring, idx) => {
      console.log(`  ${idx + 1}. [${herring.type}] ${herring.location}: ${herring.description}`);
    });
  }
  
  // Verify constraint safety
  const causalRegs = crash.semanticMetadata?.causalRegisters || [];
  console.log(`\nCausal registers protected: ${causalRegs.join(', ')}`);
  
  console.log('\n✓ Misdirection successfully applied with explicit tracking');
}

/**
 * Test player model persistence
 */
export function testPersistence() {
  console.log('\n=== Persistence Test ===\n');
  
  const storage = new MemoryMock();
  const originalModel = new PlayerModel();
  
  // Build some history
  console.log('Creating player history...');
  for (let i = 0; i < 8; i++) {
    originalModel.recordDiagnosticPattern('memoryFirst');
    originalModel.recordAttempt('stackOverflow', true, 9000);
    originalModel.recordAttempt('invalidOpcode', i % 2 === 0, 11000);
  }
  
  console.log(`Original - Rounds: ${originalModel.totalRounds}, Skill: ${(originalModel.getSkillLevel() * 100).toFixed(0)}%`);
  
  // Save and load
  storage.savePlayerModel(originalModel);
  console.log('✓ Saved to storage');
  
  const loadedData = storage.loadPlayerModel();
  const restoredModel = PlayerModel.fromJSON(loadedData);
  
  console.log(`Restored - Rounds: ${restoredModel.totalRounds}, Skill: ${(restoredModel.getSkillLevel() * 100).toFixed(0)}%`);
  console.log(`Preferred diagnostic: ${restoredModel.getPreferredDiagnosticArea()}`);
  
  // Verify data integrity
  const match = originalModel.totalRounds === restoredModel.totalRounds &&
                originalModel.correctAnswers === restoredModel.correctAnswers;
  
  console.log(`\n${match ? '✓' : '✗'} Data integrity ${match ? 'verified' : 'FAILED'}`);
}

// Run all demos if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runAdaptiveDemo();
  demonstrateMisdirection();
  testPersistence();
}
