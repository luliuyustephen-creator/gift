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
  return n.toLocaleString('en-US', { style: 'currency', currency: 'EUR' });
}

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

  useEffect(() => {
    loadCards();
    fetch('/api/auth', { cache: 'no-store' })
      .then(res => (res.ok ? res.json() : { email: null }))
      .then((data: { email: string | null }) => setAuthEmail(data.email ?? null))
      .catch(() => setAuthEmail(null));
  }, [loadCards]);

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

  function closeAccountPanel() {
    setAccountOpen(false);
    setCodeSent(false);
    setDevCode(null);
    setCodeInput('');
    setAuthError(null);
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
      if (!res.ok) throw new Error(data.error || 'Could not send the verification code.');

      setDevCode(data.devCode ?? null);
      setCodeInput('');
      setCodeSent(true);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Could not send the verification code.');
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleVerifyCode(e: React.FormEvent) {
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
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Could not verify the code.');
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleSignOut() {
    setAuthBusy(true);
    setError(null);

    try {
      const res = await fetch('/api/auth/signout', { method: 'POST' });
      if (!res.ok) throw new Error(`Request failed with ${res.status}`);
      setAuthEmail(null);
      await loadCards();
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
          <p className="eyebrow">Gift Card Manager</p>
          <h1>Never lose a gift card again</h1>
          <p className="lead">
            Add your cards, track balances and expiry dates in one place — and get reminded
            before anything goes to waste.
          </p>
          <a href="#add" className="btn btn-primary">Add a gift card</a>
        </div>
      </section>

      <section className="section section-alt" id="cards">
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
                    className={`gift-card ${status === 'expiring' ? 'is-expiring' : ''} ${status === 'expired' ? 'is-expired' : ''} ${isActive ? 'is-editing' : ''}`}
                  >
                    <span className="gift-card-status">{isActive ? 'Editing' : STATUS_LABEL[status]}</span>
                    <h3 className="gift-card-brand">{card.name}</h3>
                    <p className="gift-card-balance">{formatBalance(card.balance)}</p>
                    <div className="gift-card-meta">
                      <span>Expires {formatDate(card.expiry)}</span>
                      <div className="gift-card-actions">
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

          <div className="account-bar">
            {authEmail ? (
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
            ) : (
              <p>
                Your cards are saved on this device only.
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => (accountOpen ? closeAccountPanel() : setAccountOpen(true))}
                >
                  {accountOpen ? 'Hide' : 'Save them to your account'}
                </button>
              </p>
            )}
          </div>

          {accountOpen && !authEmail && (
            <form
              className="card account-card"
              onSubmit={codeSent ? handleVerifyCode : handleSendCode}
            >
              <div className="account-card-head">
                <h3>{codeSent ? 'Enter your verification code' : 'Save your cards to your account'}</h3>
                <p>
                  {codeSent
                    ? `We sent a 6-digit code to ${emailInput}.`
                    : 'Enter your email and we will send a one-time verification code.'}
                </p>
              </div>

              <div className="field">
                <label htmlFor="account-email">Email address</label>
                <input
                  id="account-email"
                  type="email"
                  placeholder="you@example.com"
                  value={emailInput}
                  onChange={e => setEmailInput(e.target.value)}
                  disabled={codeSent}
                  required
                />
              </div>

              {codeSent && (
                <div className="field">
                  <label htmlFor="account-code">Verification code</label>
                  <input
                    id="account-code"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="000000"
                    value={codeInput}
                    onChange={e => setCodeInput(e.target.value)}
                    required
                  />
                  {devCode && (
                    <p className="account-hint">
                      Dev mode: your code is <strong>{devCode}</strong>
                    </p>
                  )}
                </div>
              )}

              {authError && (
                <p className="account-hint is-error" role="alert">{authError}</p>
              )}

              <div className="form-actions">
                <button type="submit" className="btn btn-primary btn-block" disabled={authBusy}>
                  {authBusy ? 'Please wait…' : codeSent ? 'Verify & save' : 'Send code'}
                </button>
                <button type="button" className="btn btn-ghost" onClick={closeAccountPanel}>
                  Cancel
                </button>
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
                <label htmlFor="balance">Balance (€)</label>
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
    </>
  );
}
