export interface UrlWarning {
  id: string;
  severity: 'info' | 'elevated' | 'high';
  title: string;
  detail: string;
}

export interface UrlEducationResult {
  validFormat: boolean;
  errorMessage?: string;
  normalizedProtocol?: string;
  hostname?: string;
  pathname?: string;
  warnings: UrlWarning[];
  httpsLimitationNote: string;
  safetyDisclaimer: string;
}

const URL_SHORTENERS = ['bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'ow.ly', 'is.gd', 'cutt.ly', 'rb.gy'];
const HIGH_ABUSE_TLDS = ['.zip', '.mov', '.tk', '.ml', '.ga', '.cf', '.gq', '.top', '.xyz', '.click'];

/**
 * Safely parses and inspects a URL string locally without fetching or visiting the destination.
 */
export function inspectUrlSafely(rawInput: string): UrlEducationResult {
  const trimmed = rawInput.trim();
  const httpsLimitationNote =
    'HTTPS encrypts traffic between your device and the destination server, preventing eavesdropping on transit—but attackers also obtain free HTTPS certificates for phishing sites. A padlock icon never verifies trustworthiness.';
  const safetyDisclaimer =
    'CyberShield parses URL syntax locally and never visits, probes, or fetches submitted links. Absence of structural warnings never proves a URL is malware-free.';

  if (!trimmed) {
    return {
      validFormat: false,
      errorMessage: 'Enter a sample URL (starting with https:// or http://) to examine its anatomy.',
      warnings: [],
      httpsLimitationNote,
      safetyDisclaimer,
    };
  }

  // Block dangerous non-web schemes explicitly
  const lowered = trimmed.toLowerCase();
  if (lowered.startsWith('javascript:') || lowered.startsWith('data:') || lowered.startsWith('vbscript:')) {
    return {
      validFormat: false,
      errorMessage: 'Executable or inline data schemes (javascript:, data:) are unsafe and not standard web URLs.',
      warnings: [],
      httpsLimitationNote,
      safetyDisclaimer,
    };
  }

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return {
      validFormat: false,
      errorMessage: 'Invalid URL format. Check for missing hostnames or illegal characters.',
      warnings: [],
      httpsLimitationNote,
      safetyDisclaimer,
    };
  }

  if (!parsed.hostname || !parsed.hostname.includes('.')) {
    // Allow IP check below even if unusual, or flag missing TLD
    if (!/^(\d{1,3}\.){3}\d{1,3}$/.test(parsed.hostname)) {
      return {
        validFormat: false,
        errorMessage: 'URL must include a complete domain name (e.g., https://example.com).',
        warnings: [],
        httpsLimitationNote,
        safetyDisclaimer,
      };
    }
  }

  const warnings: UrlWarning[] = [];
  const host = parsed.hostname.toLowerCase();

  if (parsed.protocol === 'http:') {
    warnings.push({
      id: 'insecure-http',
      severity: 'high',
      title: 'Unencrypted HTTP protocol',
      detail:
        'Traffic over plain HTTP is unencrypted and can be observed or altered on public Wi-Fi or shared networks.',
    });
  } else {
    warnings.push({
      id: 'https-present',
      severity: 'info',
      title: 'HTTPS encryption present',
      detail:
        'Transport encryption is enabled, though you must still verify the exact domain owner before entering credentials.',
    });
  }

  if (parsed.username || parsed.password) {
    warnings.push({
      id: 'userinfo-trick',
      severity: 'high',
      title: 'Embedded userinfo (@) obfuscation',
      detail:
        'Characters before "@" in a URL (such as https://trusted.com@evil.example) are treated as credentials, while the real destination follows "@".',
    });
  }

  if (/^(\d{1,3}\.){3}\d{1,3}$/.test(host) || host.includes(':')) {
    warnings.push({
      id: 'ip-host',
      severity: 'high',
      title: 'Raw IP address instead of domain name',
      detail:
        'Legitimate public services rarely ask users to sign in at a raw numeric IP address.',
    });
  }

  if (host.includes('xn--')) {
    warnings.push({
      id: 'punycode',
      severity: 'high',
      title: 'Internationalized Punycode (xn--) domain',
      detail:
        'Punycode domains can visually mimic familiar Latin letters using lookalike Unicode characters (homograph attacks).',
    });
  }

  if (URL_SHORTENERS.some((s) => host === s || host.endsWith(`.${s}`))) {
    warnings.push({
      id: 'shortener',
      severity: 'elevated',
      title: 'URL shortener hides final destination',
      detail:
        'Shortened links obscure the actual host until redirected, making verification difficult.',
    });
  }

  const parts = host.split('.');
  if (parts.length >= 4) {
    warnings.push({
      id: 'deep-subdomain',
      severity: 'elevated',
      title: 'Deep subdomain nesting detected',
      detail: `Multiple subdomains (${parts.slice(0, -2).join('.')}) can be crafted to look like trusted brands while the true owner is ${parts.slice(-2).join('.')}.`,
    });
  }

  if (/(login|signin|verify|secure|account|update|wallet|support)[-.]/.test(host)) {
    warnings.push({
      id: 'deceptive-keywords',
      severity: 'elevated',
      title: 'Hyphenated security or login keywords in domain',
      detail:
        'Lookalike phishing infrastructure commonly combines brand terms with hyphens like "-verify" or "-login".',
    });
  }

  if (HIGH_ABUSE_TLDS.some((tld) => host.endsWith(tld))) {
    warnings.push({
      id: 'unusual-tld',
      severity: 'elevated',
      title: 'Uncommon or high-abuse top-level domain',
      detail:
        'While any TLD can host legitimate sites, unfamiliar extensions paired with login prompts warrant extra scrutiny.',
    });
  }

  if (parsed.pathname.toLowerCase().match(/\.(exe|bat|cmd|msi|scr|ps1|vbs|iso)$/)) {
    warnings.push({
      id: 'executable-path',
      severity: 'high',
      title: 'Direct executable file path',
      detail:
        'This URL points directly to an executable or disk-image file extension that can run code on your device.',
    });
  }

  return {
    validFormat: true,
    normalizedProtocol: parsed.protocol.replace(':', '').toUpperCase(),
    hostname: parsed.hostname,
    pathname: parsed.pathname || '/',
    warnings,
    httpsLimitationNote,
    safetyDisclaimer,
  };
}
