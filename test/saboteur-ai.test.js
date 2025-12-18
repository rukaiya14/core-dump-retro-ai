/**
 * Test Suite for Saboteur AI
 * Validates adaptive failure generation logic
 */

import { PlayerModel } from '../src/player-model.js';
import { SaboteurAI } from '../src/saboteur-ai.js';
import { CrashGenerator } from '../src/crash-generator.js';
import { MemoryMock } from '../src/memory-mock.js';

let testsPassed = 0;
let testsFailed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`✓ ${message}`);
    testsPassed++;
  } else {
    console.log(`✗ ${message}`);
    testsFailed++;
  }
}

function testPlayerModel() {
  console.log('\n=== Testing Player Model ===\n');
  
  const model = new PlayerModel();
  
  // Test initial state
  assert(model.totalRounds === 0, 'Initial rounds should be 0');
  assert(model.getSkillLevel() === 0.5, 'Initial skill should be neutral (0.5)');
  assert(!model.hasBaselineData(), 'Should not have baseline data initially');
  
  // Test recording attempts
  model.recordAttempt('nullPointer', true, 10000);
  assert(model.totalRounds === 1, 'Rounds should increment');
  assert(model.correctAnswers === 1, 'Correct answers should increment');
  
  model.recordAttempt('nullPointer', false, 15000);
  assert(model.totalRounds === 2, 'Rounds should be 2');
  assert(model.correctAnswers === 1, 'Correct answers should stay at 1');
  
  // Test confidence scoring
  const confidence = model.getConfidenceScore('nullPointer');
  assert(confidence > 0 && confidence <= 1, 'Confidence should be between 0 and 1');
  
  // Test diagnostic patterns
  model.recordDiagnosticPattern('registersFirst');
  model.recordDiagnosticPattern('registersFirst');
  model.recordDiagnosticPattern('memoryFirst');
  assert(model.getPreferredDiagnosticArea() === 'registersFirst', 
         'Should identify preferred diagnostic area');
  
  // Test baseline data threshold
  for (let i = 0; i < 3; i++) {
    model.recordAttempt('stackOverflow', true, 8000);
  }
  assert(model.hasBaselineData(), 'Should have baseline data after 5+ rounds');
  
  // Test serialization
  const json = model.toJSON();
  const restored = PlayerModel.fromJSON(json);
  assert(restored.totalRounds === model.totalRounds, 'Serialization should preserve data');
  
  console.log('');
}

function testCrashGenerator() {
  console.log('=== Testing Crash Generator ===\n');
  
  const generator = new CrashGenerator();
  
  // Test all failure types
  const types = ['nullPointer', 'stackOverflow', 'divisionByZero', 
                 'bufferOverflow', 'invalidOpcode', 'segmentationFault'];
  
  types.forEach(type => {
    const crash = generator.generate(type);
    assert(crash.failureType === type, `Should generate ${type} crash`);
    assert(crash.registers !== undefined, `${type} should have registers`);
    assert(crash.memory !== undefined, `${type} should have memory dump`);
    assert(crash.stackTrace !== undefined, `${type} should have stack trace`);
    assert(crash.correctAnswer === type, `${type} should have correct answer`);
  });
  
  // Test null pointer specifics
  const nullCrash = generator.generate('nullPointer');
  assert(nullCrash.registers.R0 === 0x00000000, 'Null pointer should have R0 = 0x00000000');
  
  // Test division by zero specifics
  const divCrash = generator.generate('divisionByZero');
  assert(divCrash.registers.R1 === 0x00000000, 'Division by zero should have R1 = 0x00000000');
  
  // Test stack overflow specifics
  const stackCrash = generator.generate('stackOverflow');
  assert(stackCrash.stackTrace.length > 10, 'Stack overflow should have deep stack trace');
  
  // Test buffer overflow specifics
  const bufferCrash = generator.generate('bufferOverflow');
  assert(bufferCrash.registers.PC === 0x41414141, 'Buffer overflow should corrupt PC');
  
  console.log('');
}

function testSaboteurAI() {
  console.log('=== Testing Saboteur AI ===\n');
  
  const model = new PlayerModel();
  const saboteur = new SaboteurAI(model);
  
  // Test initial difficulty
  assert(saboteur.difficultyLevel === 1, 'Initial difficulty should be 1');
  assert(saboteur.misdirectionIntensity === 0, 'Initial misdirection should be 0');
  
  // Test crash generation for new player
  const crash1 = saboteur.generateAdaptiveCrash();
  assert(crash1 !== undefined, 'Should generate crash for new player');
  assert(crash1.failureType !== undefined, 'Generated crash should have failure type');
  assert(crash1.misdirection !== undefined, 'Should have misdirection tracking');
  assert(crash1.generationContext !== undefined, 'Should have generation context');
  
  // Build player history
  for (let i = 0; i < 10; i++) {
    model.recordDiagnosticPattern('registersFirst');
    model.recordAttempt('nullPointer', true, 8000);
    model.recordAttempt('bufferOverflow', i < 3, 12000); // 30% success rate
  }
  
  // Test adaptation
  const crash2 = saboteur.generateAdaptiveCrash();
  assert(saboteur.difficultyLevel > 1, 'Difficulty should increase with experience');
  assert(saboteur.misdirectionIntensity > 0, 'Misdirection should be applied');
  assert(crash2.misdirection.applied === true, 'Misdirection should be marked as applied');
  
  // Test status reporting
  const status = saboteur.getAdaptationStatus();
  assert(status.hasBaseline === true, 'Status should show baseline data exists');
  assert(status.playerSkill > 0.5, 'Status should show improved skill');
  assert(status.targetingWeakness === 'bufferOverflow', 'Should target weakest area');
  
  console.log('');
}

function testMisdirection() {
  console.log('=== Testing Misdirection Logic ===\n');
  
  const model = new PlayerModel();
  const saboteur = new SaboteurAI(model);
  
  // Build strong preference for registers
  for (let i = 0; i < 8; i++) {
    model.recordDiagnosticPattern('registersFirst');
    model.recordAttempt('nullPointer', true, 7000);
  }
  
  assert(model.getPreferredDiagnosticArea() === 'registersFirst', 
         'Should detect register preference');
  
  // Generate crashes and check for explicit misdirection tracking
  let misdirectionTracked = false;
  for (let i = 0; i < 5; i++) {
    const crash = saboteur.generateAdaptiveCrash();
    if (crash.misdirection.applied && crash.misdirection.redHerrings.length > 0) {
      misdirectionTracked = true;
      
      // Verify red herrings are properly annotated
      crash.misdirection.redHerrings.forEach(herring => {
        assert(herring.type !== undefined, 'Red herring should have type');
        assert(herring.location !== undefined, 'Red herring should have location');
        assert(herring.description !== undefined, 'Red herring should have description');
      });
      break;
    }
  }
  
  assert(misdirectionTracked, 'Should apply and track misdirection explicitly');
  
  console.log('');
}

function testMemoryMock() {
  console.log('=== Testing Memory Mock ===\n');
  
  const storage = new MemoryMock();
  const model = new PlayerModel();
  
  model.recordAttempt('stackOverflow', true, 9000);
  model.recordAttempt('invalidOpcode', false, 11000);
  
  // Test save
  const saved = storage.savePlayerModel(model);
  assert(saved === true, 'Should save player model');
  assert(storage.hasPlayerData(), 'Should detect saved data');
  
  // Test load
  const loaded = storage.loadPlayerModel();
  assert(loaded !== null, 'Should load player model');
  assert(loaded.totalRounds === 2, 'Loaded data should match saved data');
  
  // Test clear
  storage.clear();
  assert(!storage.hasPlayerData(), 'Should clear data');
  
  console.log('');
}

function testAdaptiveDifficulty() {
  console.log('=== Testing Adaptive Difficulty ===\n');
  
  const model = new PlayerModel();
  const saboteur = new SaboteurAI(model);
  
  const initialDifficulty = saboteur.difficultyLevel;
  
  // Simulate skilled player
  for (let i = 0; i < 15; i++) {
    model.recordAttempt('nullPointer', true, 6000);
    model.recordAttempt('divisionByZero', true, 5500);
    saboteur.generateAdaptiveCrash(); // Trigger difficulty update
  }
  
  assert(saboteur.difficultyLevel > initialDifficulty, 
         'Difficulty should increase for skilled player');
  assert(saboteur.difficultyLevel >= 4, 
         'High skill should reach difficulty 4+');
  assert(saboteur.misdirectionIntensity > 0.5, 
         'High skill should trigger strong misdirection');
  
  console.log('');
}

function testSmoothDifficultyProgression() {
  console.log('=== Testing Smooth Difficulty Progression ===\n');
  
  const model = new PlayerModel();
  const saboteur = new SaboteurAI(model);
  
  const difficulties = [];
  
  // Gradually improve player skill
  for (let i = 0; i < 20; i++) {
    const successRate = 0.5 + (i * 0.02); // 50% to 88%
    model.recordAttempt('nullPointer', Math.random() < successRate, 8000);
    saboteur.generateAdaptiveCrash();
    difficulties.push(saboteur.difficultyLevel);
  }
  
  // Check for smooth progression (no sudden jumps > 2 levels)
  let smoothProgression = true;
  for (let i = 1; i < difficulties.length; i++) {
    if (Math.abs(difficulties[i] - difficulties[i-1]) > 2) {
      smoothProgression = false;
      break;
    }
  }
  
  assert(smoothProgression, 'Difficulty should progress smoothly without large jumps');
  assert(difficulties[difficulties.length - 1] > difficulties[0], 
         'Difficulty should increase overall');
  
  console.log('');
}

function testFailureTypeTargetingValidity() {
  console.log('=== Testing Failure Type Targeting Validity ===\n');
  
  const model = new PlayerModel();
  const saboteur = new SaboteurAI(model);
  
  // Create scenario with one untested type and one weak type
  model.recordAttempt('nullPointer', false, 12000); // Only 1 attempt - should be excluded
  model.recordAttempt('stackOverflow', false, 15000);
  model.recordAttempt('stackOverflow', false, 14000); // 0% success, 2 attempts - valid target
  model.recordAttempt('divisionByZero', true, 7000);
  model.recordAttempt('divisionByZero', true, 6000); // 100% success, 2 attempts
  
  // Get testable weaknesses (min 2 attempts)
  const weaknesses = model.getFailureTypesByDifficulty(2);
  
  assert(weaknesses.length === 2, 'Should only include types with 2+ attempts');
  assert(weaknesses[0].type === 'stackOverflow', 'Weakest should be stackOverflow (0% success)');
  assert(!weaknesses.some(w => w.type === 'nullPointer'), 
         'Should exclude types with < 2 attempts');
  
  console.log('');
}

function testConstraintSafeMisdirection() {
  console.log('=== Testing Constraint-Safe Misdirection ===\n');
  
  const model = new PlayerModel();
  const saboteur = new SaboteurAI(model);
  
  // Build player profile to trigger misdirection
  for (let i = 0; i < 8; i++) {
    model.recordDiagnosticPattern('registersFirst');
    model.recordAttempt('divisionByZero', true, 7000);
  }
  
  // Generate division by zero crash
  let divCrash = null;
  for (let i = 0; i < 10; i++) {
    const crash = saboteur.generateAdaptiveCrash();
    if (crash.failureType === 'divisionByZero') {
      divCrash = crash;
      break;
    }
  }
  
  if (divCrash) {
    // Verify divisor register (R1) is still zero (causal)
    assert(divCrash.registers.R1 === 0x00000000, 
           'Divisor register must remain zero for validity');
    
    // Verify semantic metadata exists
    assert(divCrash.semanticMetadata !== undefined, 
           'Should have semantic metadata');
    assert(divCrash.semanticMetadata.divisorRegister === 'R1', 
           'Should identify divisor register');
  }
  
  console.log('');
}

function testExplainabilityHooks() {
  console.log('=== Testing Explainability Hooks ===\n');
  
  const model = new PlayerModel();
  const saboteur = new SaboteurAI(model);
  
  // Build player history
  for (let i = 0; i < 8; i++) {
    model.recordDiagnosticPattern('memoryFirst');
    model.recordAttempt('bufferOverflow', i < 2, 10000); // 25% success
    model.recordAttempt('nullPointer', true, 6000); // 100% success
  }
  
  const crash = saboteur.generateAdaptiveCrash();
  
  // Verify generation context exists
  assert(crash.generationContext !== undefined, 'Should have generation context');
  assert(crash.generationContext.failureType !== undefined, 'Context should include failure type');
  assert(crash.generationContext.selectionReason !== undefined, 'Context should include selection reason');
  assert(crash.generationContext.explanation !== undefined, 'Context should include human-readable explanation');
  assert(crash.generationContext.explanation.length > 0, 'Explanation should not be empty');
  
  // Verify misdirection tracking
  assert(crash.misdirection !== undefined, 'Should have misdirection tracking');
  assert(typeof crash.misdirection.applied === 'boolean', 'Should track if misdirection was applied');
  
  console.log('');
}

// Run all tests
console.log('╔════════════════════════════════════════╗');
console.log('║  CORE DUMP - Saboteur AI Test Suite  ║');
console.log('╚════════════════════════════════════════╝');

testPlayerModel();
testCrashGenerator();
testSaboteurAI();
testMisdirection();
testMemoryMock();
testAdaptiveDifficulty();
testSmoothDifficultyProgression();
testFailureTypeTargetingValidity();
testConstraintSafeMisdirection();
testExplainabilityHooks();

// Summary
console.log('═══════════════════════════════════════');
console.log(`Tests Passed: ${testsPassed}`);
console.log(`Tests Failed: ${testsFailed}`);
console.log(`Total: ${testsPassed + testsFailed}`);
console.log('═══════════════════════════════════════\n');

if (testsFailed === 0) {
  console.log('✓ All tests passed!');
  process.exit(0);
} else {
  console.log('✗ Some tests failed');
  process.exit(1);
}
