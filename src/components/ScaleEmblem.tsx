export function ScaleEmblem() {
  return (
    <svg width="200" height="90" viewBox="0 0 200 90" fill="none" xmlns="http://www.w3.org/2000/svg">
      <line x1="100" y1="10" x2="100" y2="72" stroke="var(--color-gold-bright)" strokeWidth="2" />
      <line x1="28" y1="22" x2="172" y2="22" stroke="var(--color-gold-bright)" strokeWidth="2" strokeLinecap="round" />
      <line x1="28" y1="22" x2="28" y2="60" stroke="var(--color-rubric)" strokeWidth="1.5" />
      <path d="M 8 60 Q 28 82 48 60" stroke="var(--color-rubric)" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <line x1="172" y1="22" x2="172" y2="60" stroke="var(--color-gold-bright)" strokeWidth="1.5" />
      <path d="M 152 60 Q 172 82 192 60" stroke="var(--color-gold-bright)" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <circle cx="100" cy="22" r="4.5" fill="var(--color-gold-bright)" />
      <polygon points="100,4 103,10 97,10" fill="var(--color-gold-bright)" />
    </svg>
  );
}
