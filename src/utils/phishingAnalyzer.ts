export interface PhishingIndicator {
  id: string;
  category: 'Urgency' | 'Credential / OTP Request' | 'Suspicious URL' | 'Payment Demand' | 'Impersonation';
  severity: 'elevated' | 'high';
  title: string;
  matchedEvidence: string;
  whyItMatters: string;
}

export interface PhishingAnalysisResult {
  analyzedAt: string;
  characterCount: number;
  indicators: PhishingIndicator[];
  riskBand: 'No heuristic signals matched' | 'Moderate suspicion signals' | 'High suspicion signals';
  safeNextSteps: string[];
  disclaimer: string;
}

const URGENCY_PATTERNS = [
  /\b(urgent|immediately|within\s+\d+\s+(?:hour|hours|minute|minutes|min)|act\s+now|final\s+notice|last\s+warning|suspended|locked|deactivated|terminated|expires?\s+today|before\s+midnight)\b/gi,
];

const CREDENTIAL_PATTERNS = [
  /\b(otp|one[- ]time\s+password|verification\s+code|pin\s+code|password|passcode|cvv|ssn|aadhaar|pan\s+number|bank\s+login|re-?authenticate|confirm\s+your\s+account|verify\s+your\s+identity|verify\s+your\s+account)\b/gi,
];

const PAYMENT_PATTERNS = [
  /\b(gift\s*card|steam\s*card|apple\s*card|google\s*play\s*card|wire\s*transfer|crypto|bitcoin|usdt|processing\s+fee|verification\s+fee|refundable\s+fee|courier\s+fee|claim\s+your\s+prize|upi\s+pin|send\s+money)\b/gi,
];

const IMPERSONATION_PATTERNS = [
  /\b(dear\s+valued\s+(?:customer|user|member)|helpdesk\s+admin|fraud\s+department|security\s+team|it\s+support\s+alert|irs|tax\s+refund|ceo|faculty\s+urgent|new\s+number)\b/gi,
];

const SHORTENER_DOMAINS = [
  'bit.ly',
  'tinyurl.com',
  't.co',
  'goo.gl',
  'ow.ly',
  'is.gd',
  'cutt.ly',
  'rb.gy',
  'shorturl.at',
];

export function analyzePhishingMessage(rawText: string): PhishingAnalysisResult {
  const text = rawText.trim();
  const indicators: PhishingIndicator[] = [];

  const collectMatches = (patterns: RegExp[]): string[] => {
    const found = new Set<string>();
    for (const pattern of patterns) {
      const matches = text.match(pattern);
      if (matches) {
        for (const m of matches) {
          found.add(m.trim());
        }
      }
    }
    return Array.from(found).slice(0, 5);
  };

  const urgencyMatches = collectMatches(URGENCY_PATTERNS);
  if (urgencyMatches.length > 0) {
    indicators.push({
      id: 'urgency',
      category: 'Urgency',
      severity: 'elevated',
      title: 'Manufactured urgency or account threat',
      matchedEvidence: urgencyMatches.join(', '),
      whyItMatters:
        'Attackers create artificial countdowns ("suspended within 2 hours") to pressure targets into reacting before verifying the source.',
    });
  }

  const credMatches = collectMatches(CREDENTIAL_PATTERNS);
  if (credMatches.length > 0) {
    indicators.push({
      id: 'credentials',
      category: 'Credential / OTP Request',
      severity: 'high',
      title: 'Request for passwords, OTPs, or sensitive verification',
      matchedEvidence: credMatches.join(', '),
      whyItMatters:
        'Legitimate banks, universities, and platforms never request your password or one-time verification code via email, SMS, or phone.',
    });
  }

  const paymentMatches = collectMatches(PAYMENT_PATTERNS);
  if (paymentMatches.length > 0) {
    indicators.push({
      id: 'payment',
      category: 'Payment Demand',
      severity: 'high',
      title: 'Unusual payment method or advance-fee wording',
      matchedEvidence: paymentMatches.join(', '),
      whyItMatters:
        'Demands for gift cards, crypto, or small "verification fees" are hallmark patterns of advance-fee and impersonation fraud.',
    });
  }

  const impersonationMatches = collectMatches(IMPERSONATION_PATTERNS);
  if (impersonationMatches.length > 0) {
    indicators.push({
      id: 'impersonation',
      category: 'Impersonation',
      severity: 'elevated',
      title: 'Generic greeting or unverified authority pretext',
      matchedEvidence: impersonationMatches.join(', '),
      whyItMatters:
        'Mass phishing campaigns rely on generic salutations or impersonated institutional roles to establish rapid authority.',
    });
  }

  // Extract URLs safely using regex and native URL parser
  const urlCandidates = text.match(/https?:\/\/[^\s<>"{}|\\^`[\]]+/gi) || [];
  const suspiciousUrls: string[] = [];

  for (const candidate of urlCandidates) {
    try {
      const parsed = new URL(candidate);
      const host = parsed.hostname.toLowerCase();
      const isHttp = parsed.protocol === 'http:';
      const isIpHost = /^(\d{1,3}\.){3}\d{1,3}$/.test(host);
      const isShortener = SHORTENER_DOMAINS.some((s) => host === s || host.endsWith(`.${s}`));
      const hasManySubdomains = host.split('.').length >= 4;
      const hasHyphenatedBrandPattern = /(login|verify|secure|account|update|portal|auth)[-.]/.test(host);
      const hasPunycode = host.includes('xn--');

      if (isHttp || isIpHost || isShortener || hasManySubdomains || hasHyphenatedBrandPattern || hasPunycode) {
        suspiciousUrls.push(candidate);
      }
    } catch {
      suspiciousUrls.push(candidate);
    }
  }

  if (suspiciousUrls.length > 0) {
    indicators.push({
      id: 'urls',
      category: 'Suspicious URL',
      severity: 'high',
      title: 'Suspicious URL structure detected',
      matchedEvidence: suspiciousUrls.slice(0, 3).join(', '),
      whyItMatters:
        'Unencrypted HTTP links, raw IP hosts, URL shorteners, punycode, or hyphenated "verify/login" domains are frequently used to disguise malicious destinations.',
    });
  }

  const hasHigh = indicators.some((i) => i.severity === 'high');
  const riskBand =
    indicators.length === 0
      ? 'No heuristic signals matched'
      : hasHigh || indicators.length >= 2
      ? 'High suspicion signals'
      : 'Moderate suspicion signals';

  return {
    analyzedAt: new Date().toLocaleTimeString(),
    characterCount: text.length,
    indicators,
    riskBand,
    safeNextSteps: [
      'Do not click links, download attachments, or reply directly to the message.',
      'Open a fresh browser tab and visit the organization’s official website via a trusted bookmark.',
      'If the message claims to be from a friend or supervisor, confirm via a separate previously saved contact method.',
      'Submit a suspicious activity awareness report from your CyberShield dashboard if this is part of an ongoing campus/community campaign.',
    ],
    disclaimer:
      'Educational heuristic only — not an antivirus or guaranteed phishing detector. Zero matched patterns never guarantees a message is safe; sophisticated attacks may avoid common keywords.',
  };
}
