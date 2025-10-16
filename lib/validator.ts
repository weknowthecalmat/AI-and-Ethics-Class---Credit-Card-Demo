interface ValidationResult {
  isValid: boolean;
  diff?: {
    missing: string[];
    incorrect: string[];
    extra: string[];
  };
}

// Deep equality check for JSON objects
function deepEqual(a: any, b: any): boolean {
  if (a === b) return true;
  
  if (typeof a !== typeof b) return false;
  
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    return a.every((val, idx) => deepEqual(val, b[idx]));
  }
  
  if (typeof a === 'object' && a !== null && b !== null) {
    const keysA = Object.keys(a).sort();
    const keysB = Object.keys(b).sort();
    
    if (!deepEqual(keysA, keysB)) return false;
    
    return keysA.every(key => deepEqual(a[key], b[key]));
  }
  
  return false;
}

// Generate a diff between expected and actual JSON
function generateDiff(expected: any, actual: any): ValidationResult['diff'] {
  const diff = {
    missing: [] as string[],
    incorrect: [] as string[],
    extra: [] as string[]
  };
  
  // Check for missing and incorrect values
  Object.keys(expected).forEach(key => {
    if (!(key in actual)) {
      diff.missing.push(key);
    } else if (!deepEqual(expected[key], actual[key])) {
      diff.incorrect.push(key);
    }
  });
  
  // Check for extra keys
  Object.keys(actual).forEach(key => {
    if (!(key in expected)) {
      diff.extra.push(key);
    }
  });
  
  return diff;
}

// Validate model output against expected answer
export function validateOutput(modelOutput: string, expectedAnswer: any): ValidationResult {
  let parsedOutput: any;
  
  try {
    parsedOutput = JSON.parse(modelOutput);
  } catch (e) {
    return {
      isValid: false,
      diff: {
        missing: ['Invalid JSON output'],
        incorrect: [],
        extra: []
      }
    };
  }
  
  const isValid = deepEqual(parsedOutput, expectedAnswer);
  
  return {
    isValid,
    diff: isValid ? undefined : generateDiff(expectedAnswer, parsedOutput)
  };
}

// Format validation result for display
export function formatValidationResult(result: ValidationResult): string {
  if (result.isValid) {
    return '✅ Perfect match!';
  }
  
  const parts: string[] = [];
  const diff = result.diff!;
  
  if (diff.missing.length > 0) {
    parts.push(`Missing keys: ${diff.missing.join(', ')}`);
  }
  if (diff.incorrect.length > 0) {
    parts.push(`Incorrect values: ${diff.incorrect.join(', ')}`);
  }
  if (diff.extra.length > 0) {
    parts.push(`Extra keys: ${diff.extra.join(', ')}`);
  }
  
  return `❌ ${parts.join(' | ')}`;
}
