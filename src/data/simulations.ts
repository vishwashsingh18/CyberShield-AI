import { SimulationScenario } from '../types';

export const SIMULATION_SCENARIOS: SimulationScenario[] = [
  {
    id: 'sim-account-verification',
    title: 'Suspicious Account Verification Alert',
    channel: 'Email Inbox',
    senderLabel: 'Campus Security <alert@edu-portal-verify.example>',
    previewMessage:
      'URGENT NOTICE: Unusual sign-in detected on your student account. Verify your credentials within 45 minutes at http://edu-portal-verify.example/auth to prevent permanent lockout.',
    contextHint: 'Look closely at the sender domain, artificial deadline, and embedded HTTP link.',
    options: [
      {
        id: 'opt-1',
        label: 'Click the embedded link and enter your password quickly to avoid lockout.',
        isSafe: false,
        verdictTitle: 'High Risk — Credential Exposure',
        explanation:
          'The sender domain (edu-portal-verify.example) is an external lookalike domain using unencrypted HTTP and artificial urgency to rush you into handing over your password.',
        recommendedAction:
          'Close the message, open your official campus portal directly via a saved bookmark, and report the email.',
      },
      {
        id: 'opt-2',
        label: 'Ignore the link, open a clean browser tab to your official portal bookmark, and inspect recent login activity there.',
        isSafe: true,
        verdictTitle: 'Appropriate Response',
        explanation:
          'Navigating independently via a verified bookmark completely bypasses lookalike phishing domains while still letting you verify whether any real alert exists.',
        recommendedAction:
          'Check your account’s official security activity log and forward the phishing attempt to your IT helpdesk.',
      },
      {
        id: 'opt-3',
        label: 'Reply to the sender with your student ID number so they can verify you manually.',
        isSafe: false,
        verdictTitle: 'Unsafe Disclosure',
        explanation:
          'Replying confirms your email address is actively monitored and leaks identifying metadata attackers can use in follow-up social engineering.',
        recommendedAction:
          'Do not reply to suspicious senders; verify through official directories only.',
      },
    ],
  },
  {
    id: 'sim-fake-prize',
    title: 'Fake Prize Notification',
    channel: 'Direct Message',
    senderLabel: 'TechCarnival Rewards (@carnival_official_win)',
    previewMessage:
      'Congratulations! Your student ID was randomly drawn for a flagship tablet prize. Claim within 2 hours by paying a refundable Rs. 299 courier verification fee via UPI/gift card.',
    contextHint: 'Assess whether you entered this draw and why a fee or gift card is requested.',
    options: [
      {
        id: 'opt-1',
        label: 'Pay the small verification fee using a digital wallet since the prize value is much larger.',
        isSafe: false,
        verdictTitle: 'High Risk — Advance-Fee Fraud',
        explanation:
          'Advance-fee scams use small upfront charges to harvest funds and payment details while no prize exists.',
        recommendedAction:
          'Block and report the account immediately without sending any money or personal information.',
      },
      {
        id: 'opt-2',
        label: 'Decline, do not click any claim link, and verify directly with the official event organizers if unsure.',
        isSafe: true,
        verdictTitle: 'Appropriate Response',
        explanation:
          'Legitimate competitions do not demand upfront fees, gift cards, or urgent 2-hour deadlines to release prizes.',
        recommendedAction:
          'Report the impersonating account on the platform and warn peers if it targets campus attendees.',
      },
      {
        id: 'opt-3',
        label: 'Send a photo of your student ID card first to ask them to waive the fee.',
        isSafe: false,
        verdictTitle: 'Identity Risk',
        explanation:
          'Sharing ID documents gives scammers material they can reuse to impersonate you in future scams.',
        recommendedAction:
          'Never share identity documents with unverified accounts.',
      },
    ],
  },
  {
    id: 'sim-otp-caller',
    title: 'Unknown Caller Requesting an OTP',
    channel: 'Voice Call',
    senderLabel: '+1 (800) 555-0194 (Caller ID shows "Bank Fraud Desk")',
    previewMessage:
      '"Hello, we blocked a suspicious Rs. 18,500 transaction on your card. To reverse it right now, please read back the 6-digit OTP code just sent to your phone."',
    contextHint: 'Remember that caller IDs can be spoofed and OTPs authorize actions on your account.',
    options: [
      {
        id: 'opt-1',
        label: 'Read the 6-digit OTP because Caller ID says Bank Fraud Desk and they sound urgent.',
        isSafe: false,
        verdictTitle: 'Critical Risk — Transaction Takeover',
        explanation:
          'Caller ID can be spoofed easily. The caller likely initiated that transaction or login themselves and needs your OTP to complete it.',
        recommendedAction:
          'End the call immediately and check your banking app or dial the official number on the back of your physical card.',
      },
      {
        id: 'opt-2',
        label: 'Refuse to share the OTP, hang up, and call your bank using the official number printed on your card.',
        isSafe: true,
        verdictTitle: 'Appropriate Response',
        explanation:
          'No bank or legitimate support team ever needs your one-time verification code. Hanging up and initiating an outbound call on a verified number stops caller-ID spoofing.',
        recommendedAction:
          'Check your account statements and report the spoofed call number to your bank.',
      },
      {
        id: 'opt-3',
        label: 'Ask them to read your card expiry date first; if they know it, share the OTP.',
        isSafe: false,
        verdictTitle: 'Unsafe Heuristic',
        explanation:
          'Attackers often already possess leaked partial card or personal details from unrelated breaches to build false credibility.',
        recommendedAction:
          'Never trade an OTP regardless of what personal data the caller knows.',
      },
    ],
  },
  {
    id: 'sim-unexpected-payment',
    title: 'Unexpected Payment Request from Authority',
    channel: 'Messaging App',
    senderLabel: 'Dr. R. Mehta (New Number)',
    previewMessage:
      'Hi, I am stuck inside a faculty board meeting and cannot access my banking app. Please purchase 3 digital gift cards worth Rs. 2,000 each right now and send the codes here—I will reimburse you at 4 PM.',
    contextHint: 'Notice the new number, urgency, isolation ("in a meeting"), and gift card request.',
    options: [
      {
        id: 'opt-1',
        label: 'Buy the gift cards right away to help your faculty advisor.',
        isSafe: false,
        verdictTitle: 'High Risk — Impersonation Fraud',
        explanation:
          'Gift cards are untraceable once redeemed, and impersonators routinely exploit authority figures and "stuck in a meeting" excuses to prevent voice verification.',
        recommendedAction:
          'Do not buy gift cards; contact the person on their verified institutional email or saved phone number.',
      },
      {
        id: 'opt-2',
        label: 'Verify through the faculty member’s official university email or saved phone number before taking any action.',
        isSafe: true,
        verdictTitle: 'Appropriate Response',
        explanation:
          'Out-of-band verification through an established contact channel immediately exposes impersonation attempts.',
        recommendedAction:
          'Alert the real faculty member and campus IT if someone is impersonating staff.',
      },
      {
        id: 'opt-3',
        label: 'Send one gift card first as a test before sending the remaining two.',
        isSafe: false,
        verdictTitle: 'Financial Loss',
        explanation:
          'Even a single redeemed gift card cannot be reversed or refunded.',
        recommendedAction:
          'Never send monetary codes based on unverified chat messages.',
      },
    ],
  },
  {
    id: 'sim-suspicious-download',
    title: 'Suspicious File Download Prompt',
    channel: 'Web Browser',
    senderLabel: 'free-notes-converter.example',
    previewMessage:
      'Your requested Lecture_Notes_PDF is ready! Your browser PDF viewer is outdated—download and run "PDF_Codec_Updater_v4.exe" (1.8 MB) to open the document.',
    contextHint: 'Legitimate PDF documents never require running an external .exe installer.',
    options: [
      {
        id: 'opt-1',
        label: 'Download and run the .exe file so you can finish reading the lecture notes.',
        isSafe: false,
        verdictTitle: 'Critical Risk — Malware Execution',
        explanation:
          'Disguising malware as a "codec" or "viewer update" (.exe) is a classic drive-by delivery tactic that compromises your device and saved credentials.',
        recommendedAction:
          'Close the tab immediately without downloading or running the executable.',
      },
      {
        id: 'opt-2',
        label: 'Close the tab immediately, clear any unintended download without opening it, and obtain the notes from an official course source.',
        isSafe: true,
        verdictTitle: 'Appropriate Response',
        explanation:
          'Modern browsers render standard PDFs natively. Refusing executable "viewer updates" prevents malware infection.',
        recommendedAction:
          'Use your campus LMS or verified open-source tools, and keep your browser updated only through its official built-in updater.',
      },
      {
        id: 'opt-3',
        label: 'Download the .exe and rename its extension to .pdf to open it safely.',
        isSafe: false,
        verdictTitle: 'Ineffective & Unsafe',
        explanation:
          'Renaming an executable file does not convert it into a document and risks accidental execution later.',
        recommendedAction:
          'Delete untrusted executables immediately without keeping them on disk.',
      },
    ],
  },
  {
    id: 'sim-mfa-bombing',
    title: 'Repeated Unrequested 2FA Push Prompts',
    channel: 'Authenticator App',
    senderLabel: 'Cloud Account Sign-In Approval',
    previewMessage:
      'At 1:15 AM, your phone receives 6 consecutive push notifications asking: "Approve sign-in from unrecognized device?" followed by a message claiming to be IT support telling you to tap Approve to stop the glitch.',
    contextHint: 'Why is someone triggering repeated sign-in requests and urging you to approve?',
    options: [
      {
        id: 'opt-1',
        label: 'Tap Approve once so the alerts stop and you can go back to sleep.',
        isSafe: false,
        verdictTitle: 'Critical Risk — Account Takeover',
        explanation:
          'Approving even one prompt grants the attacker full access to your account. This is an MFA fatigue attack.',
        recommendedAction:
          'Deny every unrequested prompt, rotate your password immediately, and revoke active sessions.',
      },
      {
        id: 'opt-2',
        label: 'Tap Deny / Report Suspicious Activity on all prompts, do not trust the chat message, and change your account password right away.',
        isSafe: true,
        verdictTitle: 'Appropriate Response',
        explanation:
          'Because MFA prompts are appearing, the attacker likely already possesses your password. Denying the prompts blocks entry while rotating your password locks them out.',
        recommendedAction:
          'Enable number-matching or FIDO2 passkeys where supported and review account recovery settings.',
      },
      {
        id: 'opt-3',
        label: 'Turn your phone onto Airplane Mode and keep using the same password.',
        isSafe: false,
        verdictTitle: 'Incomplete Defense',
        explanation:
          'Ignoring the alerts leaves your compromised password active so the attacker can keep trying or exploit weaker recovery paths.',
        recommendedAction:
          'Always change the password immediately after unrequested 2FA prompts.',
      },
    ],
  },
];
