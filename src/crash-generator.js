/**
 * Crash Generator - Creates valid crash scenarios
 * Generates internally consistent crash dumps for different failure types
 */

export class CrashGenerator {
  constructor() {
    this.memoryBase = 0x00400000;
    this.stackBase = 0x7FFFFFFF;
    this.heapBase = 0x00600000;
  }

  /**
   * Generate a crash scenario for the specified failure type
   * All crashes include guaranteed semanticMetadata for constraint-safe misdirection
   */
  generate(failureType) {
    let crash;
    
    switch (failureType) {
      case 'nullPointer':
        crash = this._generateNullPointer();
        break;
      case 'stackOverflow':
        crash = this._generateStackOverflow();
        break;
      case 'divisionByZero':
        crash = this._generateDivisionByZero();
        break;
      case 'bufferOverflow':
        crash = this._generateBufferOverflow();
        break;
      case 'invalidOpcode':
        crash = this._generateInvalidOpcode();
        break;
      case 'segmentationFault':
        crash = this._generateSegmentationFault();
        break;
      default:
        crash = this._generateNullPointer();
    }
    
    // Guarantee semanticMetadata exists (defensive programming)
    if (!crash.semanticMetadata) {
      crash.semanticMetadata = {
        causalRegisters: ['PC', 'SP']
      };
    }
    
    return crash;
  }

  /**
   * Generate null pointer dereference crash
   */
  _generateNullPointer() {
    const faultAddress = 0x00000000;
    const pc = this.memoryBase + 0x1234;
    
    return {
      failureType: 'nullPointer',
      errorCode: 'SEGFAULT_READ',
      errorMessage: 'Segmentation fault: attempted read from address 0x00000000',
      registers: {
        PC: pc,
        SP: this.stackBase - 0x1000,
        R0: faultAddress, // Null pointer in register
        R1: 0x00000042,
        R2: 0x00600100,
        R3: 0x00000001,
        FLAGS: 0x0202
      },
      semanticMetadata: {
        causalRegisters: ['PC', 'SP', 'R0'],
        faultRegister: 'R0'
      },
      memory: this._generateMemoryDump(pc, [
        { offset: 0, value: 0x8B450000 }, // MOV instruction attempting to use R0
        { offset: 4, value: 0x83C40408 },
        { offset: 8, value: 0xC3000000 }
      ]),
      stackTrace: [
        { function: 'processData', address: pc, isRelevant: true },
        { function: 'handleRequest', address: this.memoryBase + 0x1100, isRelevant: false },
        { function: 'main', address: this.memoryBase + 0x1000, isRelevant: false }
      ],
      correctAnswer: 'nullPointer',
      explanation: 'Register R0 contains 0x00000000 (null pointer) and the error indicates attempted read from address 0x00000000'
    };
  }

  /**
   * Generate stack overflow crash
   */
  _generateStackOverflow() {
    const pc = this.memoryBase + 0x2345;
    const invalidSP = 0x00100000; // SP outside valid stack range
    
    return {
      failureType: 'stackOverflow',
      errorCode: 'STACK_OVERFLOW',
      errorMessage: 'Stack overflow: stack pointer outside valid range',
      registers: {
        PC: pc,
        SP: invalidSP, // Stack pointer corrupted
        R0: 0x00000001,
        R1: 0x00600200,
        R2: 0x00000010,
        R3: 0x00000005,
        FLAGS: 0x0206
      },
      semanticMetadata: {
        causalRegisters: ['PC', 'SP']
      },
      memory: this._generateMemoryDump(pc, [
        { offset: 0, value: 0x55894855 }, // PUSH instruction
        { offset: 4, value: 0xE8000000 }, // CALL instruction
        { offset: 8, value: 0x5D000000 }
      ]),
      stackTrace: this._generateDeepStackTrace(25), // Very deep recursion
      correctAnswer: 'stackOverflow',
      explanation: 'Stack pointer (SP) is 0x00100000, which is outside the valid stack range (should be near 0x7FFFFFFF). Deep stack trace indicates excessive recursion.'
    };
  }

  /**
   * Generate division by zero crash
   */
  _generateDivisionByZero() {
    const pc = this.memoryBase + 0x3456;
    
    return {
      failureType: 'divisionByZero',
      errorCode: 'ARITHMETIC_EXCEPTION',
      errorMessage: 'Arithmetic exception: division by zero',
      registers: {
        PC: pc,
        SP: this.stackBase - 0x800,
        R0: 0x0000002A, // Dividend
        R1: 0x00000000, // Divisor is zero!
        R2: 0x00600300,
        R3: 0x00000007,
        FLAGS: 0x0002 // Zero flag set
      },
      semanticMetadata: {
        causalRegisters: ['PC', 'SP', 'R0', 'R1'],
        divisorRegister: 'R1',
        dividendRegister: 'R0'
      },
      memory: this._generateMemoryDump(pc, [
        { offset: 0, value: 0xF7F10000 }, // DIV instruction with R1 as divisor
        { offset: 4, value: 0x89C10000 },
        { offset: 8, value: 0xC3000000 }
      ]),
      stackTrace: [
        { function: 'calculateRatio', address: pc, isRelevant: true },
        { function: 'processMetrics', address: this.memoryBase + 0x3200, isRelevant: false },
        { function: 'main', address: this.memoryBase + 0x1000, isRelevant: false }
      ],
      correctAnswer: 'divisionByZero',
      explanation: 'Register R1 contains 0x00000000 and is used as divisor in DIV instruction at PC. Zero flag is set in FLAGS register.'
    };
  }

  /**
   * Generate buffer overflow crash
   */
  _generateBufferOverflow() {
    const pc = this.memoryBase + 0x4567;
    const corruptedReturnAddr = 0x41414141; // Overwritten with 'AAAA'
    
    return {
      failureType: 'bufferOverflow',
      errorCode: 'SEGFAULT_EXEC',
      errorMessage: 'Segmentation fault: attempted execution at invalid address 0x41414141',
      registers: {
        PC: corruptedReturnAddr, // PC points to corrupted return address
        SP: this.stackBase - 0x600,
        R0: 0x00600400,
        R1: 0x00000100, // Large size value
        R2: 0x00600500,
        R3: 0x00000003,
        FLAGS: 0x0202
      },
      semanticMetadata: {
        causalRegisters: ['PC', 'SP', 'R0', 'R1'],
        bufferRegister: 'R0',
        sizeRegister: 'R1'
      },
      memory: this._generateMemoryDump(this.stackBase - 0x600, [
        { offset: 0, value: 0x41414141 }, // Corrupted data on stack
        { offset: 4, value: 0x41414141 },
        { offset: 8, value: 0x41414141 },
        { offset: 12, value: corruptedReturnAddr } // Corrupted return address
      ]),
      stackTrace: [
        { function: '???', address: corruptedReturnAddr, isRelevant: true },
        { function: 'strcpy', address: this.memoryBase + 0x4500, isRelevant: true },
        { function: 'readInput', address: this.memoryBase + 0x4200, isRelevant: false }
      ],
      correctAnswer: 'bufferOverflow',
      explanation: 'PC contains 0x41414141 (ASCII "AAAA"), indicating return address was overwritten. Stack memory shows repeated 0x41414141 pattern typical of buffer overflow.'
    };
  }

  /**
   * Generate invalid opcode crash
   */
  _generateInvalidOpcode() {
    const pc = this.memoryBase + 0x5678;
    const invalidOpcode = 0xFFFFFFFF;
    
    return {
      failureType: 'invalidOpcode',
      errorCode: 'ILLEGAL_INSTRUCTION',
      errorMessage: 'Illegal instruction at address 0x00405678',
      registers: {
        PC: pc,
        SP: this.stackBase - 0x900,
        R0: 0x00000008,
        R1: 0x00600600,
        R2: 0x00000020,
        R3: 0x00000002,
        FLAGS: 0x0200
      },
      semanticMetadata: {
        causalRegisters: ['PC', 'SP']
      },
      memory: this._generateMemoryDump(pc, [
        { offset: 0, value: invalidOpcode }, // Invalid opcode
        { offset: 4, value: 0x89C30000 },
        { offset: 8, value: 0xC3000000 }
      ]),
      stackTrace: [
        { function: 'executeCommand', address: pc, isRelevant: true },
        { function: 'dispatcher', address: this.memoryBase + 0x5400, isRelevant: false },
        { function: 'main', address: this.memoryBase + 0x1000, isRelevant: false }
      ],
      correctAnswer: 'invalidOpcode',
      explanation: 'Memory at PC (0x00405678) contains 0xFFFFFFFF, which is not a valid instruction opcode. Error message confirms illegal instruction.'
    };
  }

  /**
   * Generate segmentation fault crash
   */
  _generateSegmentationFault() {
    const pc = this.memoryBase + 0x6789;
    const invalidAddr = 0xDEADBEEF; // Invalid memory address
    
    return {
      failureType: 'segmentationFault',
      errorCode: 'SEGFAULT_WRITE',
      errorMessage: 'Segmentation fault: attempted write to address 0xDEADBEEF',
      registers: {
        PC: pc,
        SP: this.stackBase - 0x700,
        R0: invalidAddr, // Invalid address in register
        R1: 0x00000099,
        R2: 0x00600700,
        R3: 0x00000004,
        FLAGS: 0x0202
      },
      semanticMetadata: {
        causalRegisters: ['PC', 'SP', 'R0'],
        faultRegister: 'R0'
      },
      memory: this._generateMemoryDump(pc, [
        { offset: 0, value: 0x8908C389 }, // MOV instruction writing to [R0]
        { offset: 4, value: 0x83C40400 },
        { offset: 8, value: 0xC3000000 }
      ]),
      stackTrace: [
        { function: 'writeBuffer', address: pc, isRelevant: true },
        { function: 'flushCache', address: this.memoryBase + 0x6500, isRelevant: false },
        { function: 'main', address: this.memoryBase + 0x1000, isRelevant: false }
      ],
      correctAnswer: 'segmentationFault',
      explanation: 'Register R0 contains 0xDEADBEEF, an invalid memory address. Error indicates attempted write to this address, which is outside valid memory regions.'
    };
  }

  /**
   * Generate memory dump around specified address
   */
  _generateMemoryDump(baseAddr, specificValues = []) {
    const dump = [];
    const startAddr = baseAddr - 16;
    
    for (let i = 0; i < 16; i++) {
      const addr = startAddr + (i * 4);
      const specific = specificValues.find(sv => sv.offset === (addr - baseAddr));
      
      dump.push({
        address: addr,
        value: specific ? specific.value : this._randomMemoryValue(),
        isRelevant: specific !== undefined
      });
    }
    
    return dump;
  }

  /**
   * Generate deep stack trace for stack overflow
   */
  _generateDeepStackTrace(depth) {
    const trace = [];
    const recursiveFunc = 'recursiveProcess';
    
    for (let i = 0; i < depth; i++) {
      trace.push({
        function: recursiveFunc,
        address: this.memoryBase + 0x2345,
        isRelevant: i < 3 // First few frames are relevant
      });
    }
    
    trace.push({
      function: 'main',
      address: this.memoryBase + 0x1000,
      isRelevant: false
    });
    
    return trace;
  }

  /**
   * Generate random but realistic memory value
   */
  _randomMemoryValue() {
    const patterns = [
      () => Math.floor(Math.random() * 0xFFFFFFFF),
      () => 0x00000000,
      () => 0xCCCCCCCC, // Uninitialized memory pattern
      () => 0x00400000 + Math.floor(Math.random() * 0x10000)
    ];
    
    return patterns[Math.floor(Math.random() * patterns.length)]();
  }
}
