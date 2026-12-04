import { LearningModule } from '../types';

export const DEFAULT_LEARNING_MODULES: LearningModule[] = [
  {
    id: 'phishing-defense',
    title: 'Phishing & Deceptive Messaging',
    category: 'Threat Recognition',
    readMinutes: 5,
    published: true,
    source: 'curriculum',
    summary:
      'Learn how attackers disguise fraudulent emails, SMS alerts, and chat messages to trick you into revealing login credentials or clicking lookalike links.',
    explanation:
      'Phishing is a deception technique where an attacker pretends to be a trusted institution—such as a university portal, bank, courier, or cloud service—to persuade you to hand over sensitive details. Rather than breaking technical encryption, phishing exploits human trust, routine habits, and manufactured urgency.',
    warningSigns: [
      'Sender address domain slightly differs from the real organization (for example, support@campus-login-verify.com).',
      'Urgent threats such as "Your account will be suspended within 2 hours unless verified immediately."',
      'Generic greetings like "Dear Valued User" instead of your verified account name.',
      'Links whose hover preview points to an unfamiliar or shortened web address.',
    ],
    exampleScenario:
      'You receive an SMS reading: "Campus IT Alert: Your student email storage exceeded 99%. Re-authenticate at http://portal-auth-edu.co/login before midnight to avoid losing coursework." Hovering or inspecting the domain shows it is not your institution’s official .edu domain.',
    preventionTips: [
      'Never follow login links inside unexpected emails or SMS messages; open your browser and type the official bookmark yourself.',
      'Inspect the full domain name before entering any username or password.',
      'Verify account alerts through an independent official channel such as your campus IT helpdesk page.',
      'Report suspicious messages to your organization’s security desk so others can be warned.',
    ],
  },
  {
    id: 'social-engineering',
    title: 'Social Engineering Tactics',
    category: 'Human Factors',
    readMinutes: 6,
    published: true,
    source: 'curriculum',
    summary:
      'Understand psychological manipulation patterns—authority, scarcity, reciprocity, and urgency—used to bypass critical thinking.',
    explanation:
      'Social engineering targets human psychology rather than software flaws. Attackers study public profiles, campus calendars, or workplace routines to craft believable pretexts. By triggering panic, excitement, or fear of authority, they push targets to act before verifying the request.',
    warningSigns: [
      'Requests to bypass normal verification steps because "this is confidential" or "time-sensitive."',
      'Emotional pressure, flattery, or intimidation claiming consequences from leadership or law enforcement.',
      'Unsolicited tech support calls offering to fix a problem you never reported.',
      'Repeated follow-ups pushing you to stay on the call and avoid consulting anyone else.',
    ],
    exampleScenario:
      'Someone messages you on a chat app claiming to be a lab coordinator running late for an event and asks you to purchase digital gift cards immediately and send the redemption codes, promising reimbursement later that evening.',
    preventionTips: [
      'Pause whenever a request combines authority with urgency—legitimate processes tolerate verification.',
      'Confirm unusual requests using a known phone number or in-person conversation, never the reply channel provided by the requester.',
      'Limit sensitive personal details shared publicly on social media profiles.',
      'Normalize saying "Let me verify this through our official directory and call you back."',
    ],
  },
  {
    id: 'identity-impersonation',
    title: 'Identity Impersonation & Account Cloning',
    category: 'Identity Protection',
    readMinutes: 5,
    published: true,
    source: 'curriculum',
    summary:
      'Recognize fake profiles, cloned messaging accounts, and caller-ID spoofing designed to borrow someone else’s credibility.',
    explanation:
      'Identity impersonation occurs when an attacker copies a colleague’s photo, display name, or brand identity—or spoofs a trusted phone number—to ask for money, credentials, or private files. Because display names and caller IDs are easy to mimic, visual familiarity alone cannot verify identity.',
    warningSigns: [
      'A friend or faculty member messages from a brand-new account claiming they lost access to their usual number.',
      'Caller ID displays a bank or helpdesk name, yet the caller demands sensitive verification codes.',
      'Subtle username substitutions such as swapping lowercase L for uppercase I or adding extra underscores.',
      'Sudden change in tone, formatting, or payment preference (e.g., crypto or wire transfers).',
    ],
    exampleScenario:
      'An attacker creates a messaging profile using a professor’s public headshot and name, then messages students asking them to confirm their portal credentials so a "new grading sheet" can be shared.',
    preventionTips: [
      'Verify identity out-of-band using an established contact method saved earlier.',
      'Never share one-time verification codes (OTPs) with any caller, even if caller ID looks official.',
      'Enable account privacy settings to hide phone numbers and contact lists where possible.',
      'Report impersonation profiles directly to the platform.',
    ],
  },
  {
    id: 'fake-online-offers',
    title: 'Fake Online Offers & Prize Scams',
    category: 'Financial Safety',
    readMinutes: 4,
    published: true,
    source: 'curriculum',
    summary:
      'Spot fraudulent giveaways, unrealistically discounted storefronts, and advance-fee internship or scholarship scams.',
    explanation:
      'Scammers attract students and everyday shoppers with fabricated giveaways, 90%-off electronics listings, or guaranteed job offers requiring an upfront "processing" or "equipment" fee. Once payment or card details are entered, the site disappears or charges recurring fees.',
    warningSigns: [
      'Unbelievable discounts paired with countdown timers pressuring immediate checkout.',
      'Requests to pay a "refundable verification fee" or shipping charge to claim a prize you never entered to win.',
      'Online stores accepting only wire transfers, cryptocurrency, or gift cards with no buyer protection.',
      'Newly registered domain names with copied policies and missing verifiable business contact details.',
    ],
    exampleScenario:
      'A social post advertises a "Student Innovation Grant Giveaway" where winners receive a flagship laptop after paying a Rs. 499 / $12 courier verification fee through an external payment link.',
    preventionTips: [
      'Legitimate contests and grants never require an upfront fee or payment card details to release winnings.',
      'Check independent reviews and verify the domain spelling before entering payment details.',
      'Use payment methods with dispute protections rather than irreversible transfers.',
      'Bookmark official campus scholarship and retail portals.',
    ],
  },
  {
    id: 'unsafe-downloads',
    title: 'Unsafe Downloads & Malicious Attachments',
    category: 'Device Hygiene',
    readMinutes: 5,
    published: true,
    source: 'curriculum',
    summary:
      'Prevent malware infections by spotting risky executable attachments, cracked software traps, and deceptive browser prompts.',
    explanation:
      'Attackers frequently hide malware inside email attachments, pirated software installers, fake PDF viewers, or "browser update" popups. Executing an untrusted file can install spyware, ransomware, or credential stealers that silently capture saved browser logins.',
    warningSigns: [
      'Unexpected email attachments using double extensions such as invoice_2026.pdf.exe or archive formats like .iso/.zip.',
      'Websites forcing you to download a "required player" or "codec update" to view a normal document or video.',
      'Office documents prompting you to "Enable Macros" or "Enable Content" to read standard text.',
      'Software installers downloaded from third-party ad links instead of the vendor’s official domain.',
    ],
    exampleScenario:
      'While researching a class assignment, a popup warns that your browser is outdated and triggers a file download named BrowserSecurityPatch_Setup.exe. Running it installs background adware and browser hijackers.',
    preventionTips: [
      'Download software exclusively from official vendor websites or verified OS app stores.',
      'Enable file extension visibility in your operating system so disguised executables are obvious.',
      'Keep your OS, browser, and built-in endpoint protection automatically updated.',
      'Never enable document macros from external or unverified senders.',
    ],
  },
  {
    id: 'account-security',
    title: 'Account Security & Credential Hygiene',
    category: 'Access Control',
    readMinutes: 5,
    published: true,
    source: 'curriculum',
    summary:
      'Eliminate credential stuffing risk with unique passphrases, password managers, and regular session reviews.',
    explanation:
      'One of the most common ways accounts are compromised is credential stuffing: attackers take email-password pairs leaked from an unrelated site and automatically test them across banking, email, and university accounts. Reusing a single password turns one breach into total account exposure.',
    warningSigns: [
      'Using the same password—or slight variations like Spring2025! and Spring2026!—across multiple services.',
      'Receiving unexpected password reset notifications or unfamiliar login alerts from distant locations.',
      'Leaving logged-in sessions open on shared lab computers or borrowed devices.',
      'Storing sensitive passwords in unencrypted notes or plain browser tabs.',
    ],
    exampleScenario:
      'A hobby forum you joined three years ago suffers a data breach. Days later, automated bots try the same email and password on your primary email inbox and campus portal, succeeding because the password was reused.',
    preventionTips: [
      'Use a unique, randomly generated passphrase of at least 14 characters for every important account.',
      'Adopt a reputable password manager so uniqueness does not rely on memory.',
      'Review active login sessions periodically and revoke unrecognized devices.',
      'Log out completely on shared or public computers and avoid saving credentials there.',
    ],
  },
  {
    id: 'two-factor-authentication',
    title: 'Two-Factor Authentication (2FA) Defense',
    category: 'Authentication',
    readMinutes: 4,
    published: true,
    source: 'curriculum',
    summary:
      'Compare SMS codes, authenticator apps, and hardware passkeys—and learn how to defend against MFA fatigue prompts.',
    explanation:
      'Two-factor authentication adds a second verification proof beyond your password, blocking attackers even if your password leaks. However, not all second factors offer equal resilience: authenticator apps and FIDO2 passkeys resist SIM-swapping and phishing far better than SMS texts.',
    warningSigns: [
      'Repeated unexpected 2FA push notifications ("MFA bombing") asking you to approve a sign-in you did not start.',
      'Anyone asking you to read back a 6-digit verification code over phone, chat, or a third-party form.',
      'Critical accounts—especially primary email and cloud storage—relying on password-only login.',
      'Missing or unbacked-up recovery codes stored only inside the locked account itself.',
    ],
    exampleScenario:
      'At 11:30 PM, your phone buzzes five times in a row with sign-in approval prompts. An attacker already has your password and hopes you tap "Approve" just to stop the notifications.',
    preventionTips: [
      'Enable app-based TOTP authenticators or FIDO2 hardware keys/passkeys on email, banking, and academic accounts.',
      'Deny and report any unexpected MFA push prompt immediately, then change that account’s password.',
      'Store single-use recovery backup codes securely offline in case your phone is lost.',
      'Never share one-time verification codes with anyone—support staff never need them.',
    ],
  },
];
