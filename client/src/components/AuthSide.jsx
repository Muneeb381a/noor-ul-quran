import { QUOTES } from '../data/verses';
import { Verse } from './ui';

// The decorative half of the sign-in and register screens on wide displays
export default function AuthSide() {
  return (
    <aside className="auth-side">
      <p className="ar center" lang="ar" style={{ fontSize: '2.4rem', color: 'var(--gold)' }}>نور القرآن</p>
      <Verse verse={QUOTES.recite} />
    </aside>
  );
}
