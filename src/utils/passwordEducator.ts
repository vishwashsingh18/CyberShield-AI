export interface PasswordEducationResult {
  length: number;
  checks: {
    minLength12: boolean;
    hasLowercase: boolean;
    hasUppercase: boolean;
    hasNumber: boolean;
    hasSymbol: boolean;
    noCommonPattern: boolean;
  };
  scorePercent: number;
  strengthLabel: 'Empty' | 'Very Weak' | 'Weak' | 'Fair' | 'Strong' | 'Very Strong';
  suggestions: string[];
}

const COMMON_WEAK_SUBSTRINGS = [
  'password',
  '123456',
  'qwerty',
  'admin',
  'letmein',
  'welcome',
  'iloveyou',
  'abc123',
  'pass123',
];

/**
 * Purely local, stateless password strength educator.
 * Never logs, transmits, or persists the evaluated string.
 */
export function evaluatePasswordLocally(candidate: string): PasswordEducationResult {
  const length = candidate.length;
  const hasLowercase = /[a-z]/.test(candidate);
  const hasUppercase = /[A-Z]/.test(candidate);
  const hasNumber = /\d/.test(candidate);
  const hasSymbol = /[^a-zA-Z0-9\s]/.test(candidate);
  const minLength12 = length >= 12;

  const lowered = candidate.toLowerCase();
  const hasWeakWord = COMMON_WEAK_SUBSTRINGS.some((word) => lowered.includes(word));
  const hasRepeatedChars = /(.)\1{2,}/.test(candidate);
  const noCommonPattern = length > 0 && !hasWeakWord && !hasRepeatedChars;

  if (length === 0) {
    return {
      length: 0,
      checks: {
        minLength12: false,
        hasLowercase: false,
        hasUppercase: false,
        hasNumber: false,
        hasSymbol: false,
        noCommonPattern: false,
      },
      scorePercent: 0,
      strengthLabel: 'Empty',
      suggestions: ['Enter a fictional example password (never a real one) to inspect how length and variety affect resilience.'],
    };
  }

  let points = 0;
  if (length >= 8) points += 15;
  if (length >= 12) points += 20;
  if (length >= 16) points += 15;
  if (hasLowercase) points += 10;
  if (hasUppercase) points += 10;
  if (hasNumber) points += 10;
  if (hasSymbol) points += 10;
  if (noCommonPattern) points += 10;

  if (hasWeakWord) points = Math.max(5, points - 30);
  if (hasRepeatedChars) points = Math.max(5, points - 15);

  const scorePercent = Math.min(100, Math.max(0, points));

  let strengthLabel: PasswordEducationResult['strengthLabel'] = 'Very Weak';
  if (scorePercent >= 85) strengthLabel = 'Very Strong';
  else if (scorePercent >= 68) strengthLabel = 'Strong';
  else if (scorePercent >= 48) strengthLabel = 'Fair';
  else if (scorePercent >= 25) strengthLabel = 'Weak';

  const suggestions: string[] = [];
  if (length < 12) suggestions.push('Increase length to at least 12–16 characters; length adds exponential resistance to guessing.');
  if (!hasUppercase) suggestions.push('Include uppercase letters to expand the character pool.');
  if (!hasLowercase) suggestions.push('Include lowercase letters for mixed-case variety.');
  if (!hasNumber) suggestions.push('Include digits that do not form dates or sequential runs.');
  if (!hasSymbol) suggestions.push('Include punctuation or symbols.');
  if (hasWeakWord) suggestions.push('Avoid dictionary patterns or common sequences like "password" or "123456".');
  if (hasRepeatedChars) suggestions.push('Avoid repeating the same character three or more times in a row.');
  if (suggestions.length === 0) {
    suggestions.push('Good structural variety. In real life, also ensure this passphrase is unique to one account via a password manager.');
  }

  return {
    length,
    checks: {
      minLength12,
      hasLowercase,
      hasUppercase,
      hasNumber,
      hasSymbol,
      noCommonPattern,
    },
    scorePercent,
    strengthLabel,
    suggestions,
  };
}
