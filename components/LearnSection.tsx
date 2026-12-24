const TOPICS = [
  {
    title: 'Two-factor authentication (2FA/MFA)',
    body: 'Password plus a second proof: authenticator-app code, passkey or security key. A leaked password alone then is not enough. Prefer app/passkey over SMS, turn it on for email and banking first, and save recovery codes offline.',
  },
  {
    title: 'Passkeys',
    body: 'A cryptographic key on your device replaces the password; you approve with fingerprint, face or PIN. Passkeys only work on the real site, so they resist phishing, and there is no secret for a website to leak.',
  },
  {
    title: 'Phishing',
    body: 'Fake pages and messages steal passwords and OTPs. Watch for urgency, look-alike domains and requests for OTP/PIN/CVV. Never use the link in the message — open the official app yourself.',
  },
  {
    title: 'OTP and UPI scams',
    body: 'Never share an OTP. Receiving money never needs a PIN, OTP or QR scan — entering a UPI PIN always sends money. Decline unexpected collect requests. If money is gone, call the bank at once; in India also report at cybercrime.gov.in or helpline 1930.',
  },
  {
    title: 'If an account is hacked',
    body: 'Secure email first, then change the hacked password, sign out all devices, turn on 2FA, check recovery details and forwarding rules, and change that password everywhere it was reused. For banking, call the bank immediately.',
  },
  {
    title: 'Password managers and backups',
    body: 'A manager stores a unique random password per account behind one strong master passphrase. Back up important data 3-2-1 (3 copies, 2 media, 1 offsite) and keep 2FA recovery codes somewhere safe.',
  },
]

export function LearnSection() {
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
      {TOPICS.map((topic, index) => (
        <article key={topic.title} className="card p-5 sm:p-6">
          <p className="data-label">0{index + 1} / Habit</p>
          <h3 className="card-title mt-2">{topic.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{topic.body}</p>
        </article>
      ))}
    </div>
  )
}
