"use client";
import { useState, useEffect } from 'react';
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

  useEffect(() => {
    let cancelled = false;

    async function loadCards() {
      try {
        const res = await fetch('/api/cards', { cache: 'no-store' });
        if (!res.ok) throw new Error(`Request failed with ${res.status}`);
        const data: GiftCard[] = await res.json();
        if (!cancelled) setCards(data);
      } catch {
        if (!cancelled) setError('Could not load your gift cards. Please refresh the page.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadCards();
    return () => {
      cancelled = true;
    };
  }, []);

  function resetForm() {
    setName('');
    setExpiry('');
    setBalance('');
    setEditingId(null);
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

      <section className="section" id="add">
        <div className="container">
          {error && (
            <p className="alert" role="alert">{error}</p>
          )}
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

      <section className="section section-alt" id="cards">
        <div className="container">
          <div className="section-head">
            <p className="eyebrow">My cards</p>
            <h2>Your gift cards</h2>
            {!loading && cards.length > 0 && (
              <p className="lead">
                {cards.length} card{cards.length !== 1 ? 's' : ''} · Total balance{' '}
                <strong style={{ color: 'var(--fg-2)' }}>{formatBalance(totalBalance)}</strong>
              </p>
            )}
          </div>

          {loading ? (
            <div className="card empty-state">
              <h3>Loading your gift cards…</h3>
            </div>
          ) : cards.length === 0 ? (
            <div className="card empty-state">
              <h3>No cards yet</h3>
              <p>Add your first gift card above to see it here.</p>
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
            </div>
          )}
        </div>
      </section>
    </>
  );
}
