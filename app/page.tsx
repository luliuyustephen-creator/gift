"use client";
import { useState, useEffect, useCallback } from 'react';
import type { GiftCard } from '@/lib/gift-card';

function getStatus(expiry: string): 'expired' | 'expiring' | 'active' {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const exp = new Date(expiry);
  exp.setHours(0, 0, 0, 0);
  const diffDays = Math.round((exp.getTime() - today.getTime()) / 86400000);
  if (diffDays < 0) return 'expired';
  if (diffDays <= 30) return 'expiring';
  return 'active';
}

function formatBalance(n: number): string {
  return n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}

const faqItems = [
  {
    q: 'Do gift cards expire?',
    a: 'Often, yes. Many retailers set an expiry date, and in the US federal rules generally require gift card funds to stay usable for at least five years from purchase or last load. Promotional cards and vouchers usually expire much sooner.',
  },
  {
    q: 'Can I still use an expired gift card?',
    a: 'Sometimes. Some issuers reactivate an expired card or reissue the remaining balance when you ask their support team. It depends on the store and on local law, so contact the issuer before you give up on the balance.',
  },
  {
    q: 'What happens to the money left on an expired gift card?',
    a: 'In most cases the balance stays with the issuer and is written off as unused. A few jurisdictions, such as California, require small remaining balances to be redeemable in cash on request.',
  },
  {
    q: 'How do I keep track of gift card balances and expiry dates?',
    a: 'Write every card into one list as soon as you receive it: name, balance and expiry date. CardExpira keeps that list online, sorts it by the nearest expiry date and flags the cards that are about to lapse.',
  },
  {
    q: 'Do digital gift cards expire too?',
    a: 'Yes. E-gift cards follow the same rules as physical cards: they carry an expiry date set by the issuer, and the balance is lost the same way if it is never used.',
  },
  {
    q: 'Can I use CardExpira on my phone and my laptop?',
    a: 'Yes. Sign in with your email on any device and the same list appears, because your cards are stored with your account rather than in one browser.',
  },
  {
    q: 'Does CardExpira store my card number?',
    a: 'No. CardExpira only stores the card name, balance and expiry date, so there is no card number or security code to leak.',
  },
  {
    q: 'Is CardExpira free?',
    a: 'Yes, CardExpira is free to use.',
  },
];

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqItems.map(item => ({
    '@type': 'Question',
    name: item.q,
    acceptedAnswer: { '@type': 'Answer', text: item.a },
  })),
};

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

const STATUS_LABEL: Record<GiftCardStatus, string> = {
  expired: 'Expired',
  expiring: 'Expiring soon',
  active: 'Active',
};

type GiftCardStatus = ReturnType<typeof getStatus>;

export default function Page() {
  const [cards, setCards] = useState<GiftCard[]>([]);
  const [name, setName] = useState('');
  const [expiry, setExpiry] = useState('');
  const [balance, setBalance] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [authEmail, setAuthEmail] = useState<string | null>(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const [emailInput, setEmailInput] = useState('');
  const [codeInput, setCodeInput] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [devCode, setDevCode] = useState<string | null>(null);
  const [notifyEnabled, setNotifyEnabled] = useState(false);
  const [notifyBusy, setNotifyBusy] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const loadCards = useCallback(async () => {
    try {
      const res = await fetch('/api/cards', { cache: 'no-store' });
      if (!res.ok) throw new Error(`Request failed with ${res.status}`);
      const data: GiftCard[] = await res.json();
      setCards(data);
    } catch {
      setError('Could not load your gift cards. Please refresh the page.');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadAccount = useCallback(async () => {
    try {
      const res = await fetch('/api/auth', { cache: 'no-store' });
      if (!res.ok) throw new Error(`Request failed with ${res.status}`);
      const data: { email: string | null; notifyEnabled?: boolean } = await res.json();
      setAuthEmail(data.email ?? null);
      setNotifyEnabled(Boolean(data.notifyEnabled));
    } catch {
      setAuthEmail(null);
      setNotifyEnabled(false);
    }
  }, []);

  useEffect(() => {
    loadCards();
    loadAccount();
  }, [loadCards, loadAccount]);

  useEffect(() => {
    function handleSignInRequest() {
      setAccountOpen(true);
      window.setTimeout(() => {
        document.getElementById('account')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        document.getElementById('account-email')?.focus({ preventScroll: true });
      }, 0);
    }

    window.addEventListener('cardexpira:signin', handleSignInRequest);
    return () => window.removeEventListener('cardexpira:signin', handleSignInRequest);
  }, []);

  function resetForm() {
    setName('');
    setExpiry('');
    setBalance('');
    setEditingId(null);
  }

  function openAddForm() {
    document.getElementById('add')?.scrollIntoView({ behavior: 'smooth' });
    window.setTimeout(() => {
      document.getElementById('name')?.focus({ preventScroll: true });
    }, 400);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const bal = parseFloat(balance);
    if (!name.trim() || !expiry || isNaN(bal) || bal < 0) return;

    setSaving(true);
    setError(null);

    try {
      const res = await fetch(editingId ? `/api/cards/${editingId}` : '/api/cards', {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), expiry, balance: bal }),
      });
      if (!res.ok) throw new Error(`Request failed with ${res.status}`);

      const saved: GiftCard = await res.json();
      setCards(prev =>
        editingId ? prev.map(c => (c.id === saved.id ? saved : c)) : [saved, ...prev]
      );
      resetForm();
      document.getElementById('cards')?.scrollIntoView({ behavior: 'smooth' });
    } catch {
      setError('Could not save the gift card. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  function handleEdit(card: GiftCard) {
    setName(card.name);
    setExpiry(card.expiry);
    setBalance(String(card.balance));
    setEditingId(card.id);
    document.getElementById('add')?.scrollIntoView({ behavior: 'smooth' });
  }

  async function handleRemove(id: string) {
    setError(null);
    try {
      const res = await fetch(`/api/cards/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error(`Request failed with ${res.status}`);
      setCards(prev => prev.filter(c => c.id !== id));
      if (editingId === id) resetForm();
    } catch {
      setError('Could not remove the gift card. Please try again.');
    }
  }

  async function handleToggleMute(card: GiftCard) {
    setError(null);
    try {
      const res = await fetch(`/api/cards/${card.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ muted: !card.muted }),
      });
      if (!res.ok) throw new Error(`Request failed with ${res.status}`);
      const saved: GiftCard = await res.json();
      setCards(prev => prev.map(c => (c.id === saved.id ? saved : c)));
    } catch {
      setError('Could not change reminders for this card. Please try again.');
    }
  }

  function closeAccountPanel() {
    setAccountOpen(false);
    setAuthError(null);
    setCodeSent(false);
    setCodeInput('');
    setDevCode(null);
  }

  async function handleSendCode(e: React.FormEvent) {
    e.preventDefault();
    setAuthBusy(true);
    setAuthError(null);

    try {
      const res = await fetch('/api/auth/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailInput }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Could not send the code.');

      setDevCode(typeof data.devCode === 'string' ? data.devCode : null);
      setCodeSent(true);
      document.getElementById('account-code')?.focus({ preventScroll: true });
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Could not send the code.');
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setAuthBusy(true);
    setAuthError(null);

    try {
      const res = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailInput, code: codeInput }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Could not verify the code.');

      setAuthEmail(data.email);
      closeAccountPanel();
      await loadCards();
      await loadAccount();
      window.dispatchEvent(new Event('cardexpira:account'));
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Could not verify the code.');
    } finally {
      setAuthBusy(false);
    }
  }

  async function toggleNotify() {
    const next = !notifyEnabled;
    setNotifyBusy(true);
    setError(null);

    try {
      const res = await fetch('/api/notifications/preferences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: next }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Could not update your reminder settings.');
      setNotifyEnabled(Boolean(data.enabled));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update your reminder settings.');
    } finally {
      setNotifyBusy(false);
    }
  }

  async function handleSignOut() {
    setAuthBusy(true);
    setError(null);

    try {
      const res = await fetch('/api/auth/signout', { method: 'POST' });
      if (!res.ok) throw new Error(`Request failed with ${res.status}`);
      setAuthEmail(null);
      setNotifyEnabled(false);
      await loadCards();
      window.dispatchEvent(new Event('cardexpira:account'));
    } catch {
      setError('Could not sign out. Please try again.');
    } finally {
      setAuthBusy(false);
    }
  }

  const totalBalance = cards.reduce((sum, c) => sum + c.balance, 0);
  const isEditing = editingId !== null;

  const sortedCards = [...cards].sort(
    (a, b) => new Date(a.expiry).getTime() - new Date(b.expiry).getTime()
  );

  return (
    <>
      <section className="hero">
        <div className="container">
          <p className="eyebrow">CardExpira</p>
          <h1>Never let a gift card expire again</h1>
          <p className="lead">
            Add your cards, track balances and expiry dates in one place — and get reminded
            before anything goes to waste.
          </p>
          <a href="#add" className="btn btn-primary">Add a gift card</a>

          <ul className="hero-points">
            <li>
              <span className="hero-point-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2.5" y="6" width="19" height="13" rx="3" />
                  <path d="M2.5 10.5h19" />
                  <circle cx="7" cy="14.5" r="1.2" />
                </svg>
              </span>
              <h2>Balances at a glance</h2>
              <p>See exactly what is left on every card, and the total across all of them.</p>
            </li>
            <li>
              <span className="hero-point-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7.5V12l3 1.8" />
                </svg>
              </span>
              <h2>Never miss an expiry</h2>
              <p>Cards close to their date are flagged before the balance goes to waste.</p>
            </li>
            <li>
              <span className="hero-point-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2.5" y="4.5" width="13" height="10" rx="2" />
                  <path d="M6 18.5h6" />
                  <rect x="16.5" y="9" width="5" height="10" rx="1.6" />
                </svg>
              </span>
              <h2>Same list everywhere</h2>
              <p>Sign in with your email and your cards follow you to any device.</p>
            </li>
          </ul>
        </div>
      </section>

      <section className="section" id="cards">
        <div className="container">
          {error && (
            <p className="alert" role="alert">{error}</p>
          )}
          <div className="section-head section-head-split">
            <div>
              <p className="eyebrow">My cards</p>
              <h2>Your gift cards</h2>
              {!loading && cards.length > 0 && (
                <p className="lead">
                  {cards.length} card{cards.length !== 1 ? 's' : ''} · Total balance{' '}
                  <strong style={{ color: 'var(--fg-2)' }}>{formatBalance(totalBalance)}</strong>
                </p>
              )}
            </div>
            {!loading && cards.length > 0 && (
              <button type="button" className="btn btn-primary btn-sm" onClick={openAddForm}>
                + Add card
              </button>
            )}
          </div>

          {loading ? (
            <div className="card empty-state">
              <h3>Loading your gift cards…</h3>
            </div>
          ) : cards.length === 0 ? (
            <div className="card empty-state">
              <h3>No cards yet</h3>
              <p>Add your first gift card to keep track of its balance and expiry date.</p>
              <button type="button" className="btn btn-primary" onClick={openAddForm}>
                Add a card
              </button>
            </div>
          ) : (
            <div className="card-grid">
              {sortedCards.map(card => {
                const status = getStatus(card.expiry);
                const isActive = editingId === card.id;
                return (
                  <div
                    key={card.id}
                    className={`gift-card ${status === 'active' ? 'is-active' : ''} ${status === 'expiring' ? 'is-expiring' : ''} ${status === 'expired' ? 'is-expired' : ''} ${isActive ? 'is-editing' : ''}`}
                  >
                    <div className="gift-card-head">
                      <h3 className="gift-card-brand">{card.name}</h3>
                      <span className="gift-card-status">
                        {isActive ? 'Editing' : STATUS_LABEL[status]}
                      </span>
                    </div>
                    <p className="gift-card-balance">{formatBalance(card.balance)}</p>
                    <div className="gift-card-meta">
                      <span>Expires {formatDate(card.expiry)}</span>
                      <div className="gift-card-actions">
                        <button
                          type="button"
                          className={`gift-card-mute ${card.muted ? 'is-on' : ''}`}
                          onClick={() => handleToggleMute(card)}
                          aria-pressed={Boolean(card.muted)}
                          aria-label={`${card.muted ? 'Turn on' : 'Turn off'} expiry reminders for ${card.name}`}
                        >
                          {card.muted ? 'Unmute' : 'Mute'}
                        </button>
                        <button
                          type="button"
                          className="gift-card-edit"
                          onClick={() => handleEdit(card)}
                          aria-label={`Edit ${card.name}`}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="gift-card-remove"
                          onClick={() => handleRemove(card.id)}
                          aria-label={`Remove ${card.name}`}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
              <button type="button" className="gift-card gift-card-add" onClick={openAddForm}>
                <span className="gift-card-add-icon" aria-hidden="true">+</span>
                <span className="gift-card-add-label">Add a card</span>
              </button>
            </div>
          )}

          <div className="account-bar" id="account">
            {authEmail ? (
              <>
                <p>
                  Signed in as <strong>{authEmail}</strong> — your cards are saved to this account.
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={handleSignOut}
                    disabled={authBusy}
                  >
                    Sign out
                  </button>
                </p>
                <div className="notify-row">
                  <div className="notify-copy">
                    <span className="notify-title">Expiry reminders</span>
                    <span className="notify-desc">
                      Email me 7, 3 and 1 day before a card expires. The 3-day nudge is for
                      cards over $20.
                    </span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={notifyEnabled}
                    aria-label="Email me before a gift card expires"
                    className={`switch${notifyEnabled ? ' is-on' : ''}`}
                    onClick={toggleNotify}
                    disabled={notifyBusy}
                  >
                    <span className="switch-knob" aria-hidden="true" />
                  </button>
                </div>
              </>
            ) : (
              <p>
                Your cards are saved on this device only.
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => (accountOpen ? closeAccountPanel() : setAccountOpen(true))}
                >
                  {accountOpen ? 'Hide' : 'Sign in'}
                </button>
              </p>
            )}
          </div>

          {accountOpen && !authEmail && (
            <form className="card account-card" onSubmit={codeSent ? handleVerify : handleSendCode}>
              <div className="account-card-head">
                <h3>{codeSent ? 'Enter your code' : 'Sign in to your account'}</h3>
                <p>
                  {codeSent
                    ? `We sent a 6-digit code to ${emailInput}. It expires in 10 minutes.`
                    : 'Enter your email and we will send you a 6-digit code.'}
                </p>
              </div>

              {!codeSent && (
                <div className="field">
                  <label htmlFor="account-email">Email address</label>
                  <input
                    id="account-email"
                    type="email"
                    placeholder="you@example.com"
                    value={emailInput}
                    onChange={e => setEmailInput(e.target.value)}
                    required
                  />
                </div>
              )}

              {codeSent && (
                <div className="field">
                  <label htmlFor="account-code">Verification code</label>
                  <input
                    id="account-code"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    placeholder="123456"
                    value={codeInput}
                    onChange={e => setCodeInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    required
                  />
                </div>
              )}

              {devCode && (
                <p className="account-hint">
                  Dev mode: your code is <strong>{devCode}</strong>
                </p>
              )}

              {authError && (
                <p className="account-hint is-error" role="alert">{authError}</p>
              )}

              <div className="form-actions">
                <button type="submit" className="btn btn-primary btn-block" disabled={authBusy}>
                  {authBusy
                    ? 'Please wait…'
                    : codeSent
                      ? 'Verify & save'
                      : 'Send code'}
                </button>
                {codeSent ? (
                  <button
                    type="button"
                    className="btn btn-ghost"
                    disabled={authBusy}
                    onClick={() => {
                      setCodeSent(false);
                      setCodeInput('');
                      setDevCode(null);
                      setAuthError(null);
                    }}
                  >
                    Change email
                  </button>
                ) : (
                  <button type="button" className="btn btn-ghost" onClick={closeAccountPanel}>
                    Cancel
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      </section>

      <section className="section" id="add">
        <div className="container">
          <div className="section-head">
            <p className="eyebrow">{isEditing ? 'Edit card' : 'Add a card'}</p>
            <h2>{isEditing ? 'Update this gift card' : 'Register a new gift card'}</h2>
            <p className="lead">Enter the brand, when it expires, and how much is left.</p>
          </div>
          <form className="card form-card" onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="name">Card name</label>
              <input
                id="name"
                type="text"
                placeholder="e.g. Amazon, H&M, Starbucks"
                value={name}
                onChange={e => setName(e.target.value)}
                required
              />
            </div>
            <div className="form-row">
              <div className="field">
                <label htmlFor="expiry">Expiry date</label>
                <input
                  id="expiry"
                  type="date"
                  value={expiry}
                  onChange={e => setExpiry(e.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="balance">Balance ($)</label>
                <input
                  id="balance"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={balance}
                  onChange={e => setBalance(e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary btn-block" disabled={saving}>
                {saving ? 'Saving…' : isEditing ? 'Save changes' : 'Add card'}
              </button>
              {isEditing && (
                <button type="button" className="btn btn-ghost" onClick={resetForm}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      </section>

      <section className="section" id="faq">
        <div className="container">
          <div className="section-head">
            <p className="eyebrow">Questions</p>
            <h2>Gift card expiry, answered</h2>
          </div>
          <div className="faq">
            {faqItems.map(item => (
              <details key={item.q}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
          />
        </div>
      </section>
    </>
  );
}
