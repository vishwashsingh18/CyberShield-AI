import { QuizQuestion } from '../types';

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    category: 'Phishing',
    prompt:
      'You receive an urgent email claiming your university email will be deleted in 3 hours unless you click a link to confirm your password. What is the safest first step?',
    options: [
      'Open a new browser tab and go directly to the official university portal via a trusted bookmark to check notices.',
      'Click the link in the email just to see if the login page displays your university logo.',
      'Reply to the email asking the sender to confirm their employee ID.',
      'Forward the email link to classmates to see if they received it too.',
    ],
    correctIndex: 0,
    explanation:
      'Never interact with links inside urgent account-suspension messages. Navigating independently via a known bookmark eliminates lookalike domain risk.',
  },
  {
    id: 'q2',
    category: 'Two-Factor Authentication',
    prompt:
      'Why are authenticator apps or hardware passkeys generally stronger than SMS text-message codes for two-factor authentication?',
    options: [
      'SMS messages can be intercepted through SIM-swapping or carrier social engineering, whereas passkeys bind to the real domain.',
      'SMS codes expire in 24 hours, while authenticator apps never expire.',
      'Authenticator apps automatically reset your password every week.',
      'SMS authentication cannot be used on smartphones.',
    ],
    correctIndex: 0,
    explanation:
      'SIM-swapping attacks transfer your phone number to an attacker’s SIM. Authenticator apps stay local to your device, and FIDO2 passkeys cryptographically verify the site domain.',
  },
  {
    id: 'q3',
    category: 'URL Safety',
    prompt:
      'You see a link formatted as https://accounts-google.com.security-check.example/login. Which domain actually controls the server you are visiting?',
    options: [
      'security-check.example',
      'accounts-google.com',
      'google.com',
      'login',
    ],
    correctIndex: 0,
    explanation:
      'The registrable domain immediately precedes the first single slash after the protocol. Everything before it (like accounts-google.com) is just a subdomain controlled by the attacker.',
  },
  {
    id: 'q4',
    category: 'HTTPS Limitations',
    prompt:
      'What does the padlock icon (HTTPS) in a web browser actually guarantee?',
    options: [
      'Traffic between your browser and that specific server is encrypted in transit, not that the site owner is trustworthy.',
      'The website has been certified malware-free by cybersecurity authorities.',
      'The domain belongs to a verified legitimate company.',
      'Your password cannot be phished on that page.',
    ],
    correctIndex: 0,
    explanation:
      'Phishing sites routinely obtain free TLS/HTTPS certificates. Encryption protects data in transit, but it never proves the site itself is honest or legitimate.',
  },
  {
    id: 'q5',
    category: 'Social Engineering',
    prompt:
      'Someone calls claiming to be from your bank’s fraud department and asks for the 6-digit OTP just sent to your phone to "cancel a suspicious charge." What should you do?',
    options: [
      'Hang up immediately and call the official support number printed on the back of your bank card.',
      'Share the code only if the caller knows the last four digits of your card.',
      'Read the first three digits of the code to test whether they are legitimate.',
      'Stay on the line and open your banking app while sharing your screen.',
    ],
    correctIndex: 0,
    explanation:
      'Legitimate support staff never ask for OTPs. Attackers trigger a login or transfer on your account and trick you into reading the authorization code.',
  },
  {
    id: 'q6',
    category: 'Credential Hygiene',
    prompt:
      'Which password practice best defends against credential stuffing attacks?',
    options: [
      'Using a unique, long randomly generated passphrase for every account stored in a password manager.',
      'Using one complex 14-character password with symbols across all personal and academic accounts.',
      'Appending the current year to the end of your favorite password every six months.',
      'Writing down the same short PIN across multiple apps so you never need password reset.',
    ],
    correctIndex: 0,
    explanation:
      'Credential stuffing replays passwords leaked from one breached site against other sites. Uniqueness per account stops one breach from compromising other accounts.',
  },
  {
    id: 'q7',
    category: 'Unsafe Downloads',
    prompt:
      'You receive an email attachment named Scholarship_Award_Form.pdf.exe. What does the double extension indicate?',
    options: [
      'It is a Windows executable program disguised with ".pdf" in the filename to look like a document.',
      'It is an encrypted PDF document that opens automatically in any PDF reader.',
      'It is a compressed backup created by Google Drive.',
      'It is a verified digital signature certificate.',
    ],
    correctIndex: 0,
    explanation:
      'Operating systems treat the final extension (.exe) as the file type. Attackers add .pdf before .exe hoping users only glance at the middle of the filename.',
  },
  {
    id: 'q8',
    category: 'MFA Fatigue',
    prompt:
      'You suddenly receive multiple unrequested two-factor approval notifications on your phone late at night. What does this likely mean?',
    options: [
      'Someone already knows your password and is spamming push prompts hoping you accidentally approve one.',
      'Your authenticator app is syncing routine software updates.',
      'Your Wi-Fi router is resetting its encryption keys.',
      'You should tap "Approve" once so the notifications stop.',
    ],
    correctIndex: 0,
    explanation:
      'This is an MFA fatigue (push bombing) attack. Deny the prompts, notify security if applicable, and change that account’s password immediately.',
  },
  {
    id: 'q9',
    category: 'Fake Online Offers',
    prompt:
      'A message says you won an international tech raffle you never entered, and asks for a small $10 processing payment via gift card to release the prize. How should you evaluate this?',
    options: [
      'Treat it as an advance-fee scam—legitimate prizes do not require upfront gift-card payments.',
      'Pay the fee using a prepaid card since $10 is a small risk.',
      'Send your government ID first to verify eligibility before paying.',
      'Click the link to check if other winners are listed on the page.',
    ],
    correctIndex: 0,
    explanation:
      'Unsolicited prize notifications demanding upfront fees or irreversible gift-card payments are classic advance-fee fraud.',
  },
  {
    id: 'q10',
    category: 'Device Security',
    prompt:
      'After checking your email on a shared campus library workstation, what is the most reliable way to protect your session?',
    options: [
      'Explicitly sign out of your accounts, close the browser, and avoid saving passwords or "Stay signed in."',
      'Simply close the browser tab without signing out.',
      'Minimize the browser window and turn off the monitor.',
      'Bookmark the login page for faster access next week.',
    ],
    correctIndex: 0,
    explanation:
      'Closing a tab or minimizing the window can leave session cookies active for the next person who uses the workstation.',
  },
  {
    id: 'q11',
    category: 'Identity Impersonation',
    prompt:
      'A teammate messages you from an unknown number claiming they changed phones and urgently need you to send project source files or gift cards. What is the safest response?',
    options: [
      'Contact the teammate using their previously saved contact details or official team channel to verify.',
      'Send the files right away because their profile photo matches your teammate.',
      'Ask the unknown number to send a selfie before proceeding.',
      'Reply with your own login details so they can download the files directly.',
    ],
    correctIndex: 0,
    explanation:
      'Profile photos and display names are trivial to copy. Out-of-band verification via a known trusted channel defeats impersonation.',
  },
  {
    id: 'q12',
    category: 'Safe Browsing',
    prompt:
      'When analyzing a suspicious text message containing a shortened link (e.g. bit.ly/...), why should you avoid clicking it directly to inspect where it goes?',
    options: [
      'Shortened URLs hide the true destination and clicking them can trigger malicious redirects or confirm your address is active.',
      'Shortened URLs automatically install ransomware the instant the characters appear in SMS.',
      'URL shorteners only work on desktop browsers.',
      'Clicking a shortened URL permanently disables two-factor authentication.',
    ],
    correctIndex: 0,
    explanation:
      'Shortened links obscure the destination domain and may carry tracking tokens confirming active targets or redirect to credential-harvesting pages.',
  },
];
