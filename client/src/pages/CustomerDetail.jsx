import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, day, money } from '../api.js';
import CustomerForm from '../components/CustomerForm.jsx';

const today = () => {
  const now = new Date();
  const offsetMs = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - offsetMs).toISOString().slice(0, 10);
};

export default function CustomerDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState(null);
  const [txs, setTxs] = useState([]);
  const [form, setForm] = useState({ type: 'credit', amount: '', note: '', date: today() });
  const [formError, setFormError] = useState('');
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const [submittingTx, setSubmittingTx] = useState(false);
  const [deletingCustomer, setDeletingCustomer] = useState(false);

  const load = useCallback(async () => {
    try {
      const [c, t] = await Promise.all([api.customer(id), api.transactions(id)]);
      setCustomer(c); setTxs(t); setError('');
    } catch (e) { setError(e.message); }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  async function addTx(e) {
    e.preventDefault();
    const numericAmount = Number(form.amount);
    if (!(numericAmount > 0)) return setFormError('Enter an amount greater than 0.');
    setSubmittingTx(true);
    try {
      await api.addTransaction(id, { ...form, amount: numericAmount });
      setForm((prev) => ({ ...prev, amount: '', note: '' }));
      setFormError(''); await load();
    } catch (err) { setFormError(err.message); } finally { setSubmittingTx(false); }
  }

  async function removeTx(tx) {
    if (!window.confirm(`Delete this ${tx.type === 'credit' ? 'credit' : 'payment'} of ${money(tx.amount)}?`)) return;
    try { await api.deleteTransaction(tx._id); await load(); } catch (err) { setError(err.message); }
  }

  async function removeCustomer() {
    if (!window.confirm(`Delete ${customer.name} and all their transactions? This cannot be undone.`)) return;
    setDeletingCustomer(true);
    try { await api.deleteCustomer(id); navigate('/customers'); } catch (err) { setError(err.message); setDeletingCustomer(false); }
  }

  if (error && !customer) return (<><p className="error banner">{error}</p><Link to="/customers">Back to customers</Link></>);
  if (!customer) return <p className="muted">Loading…</p>;

  return (
    <>
      <Link to="/customers" className="back">Customers</Link>
      <div className="page-head">
        <div>
          <h1>{customer.name}</h1>
          <p className="muted">{[customer.phone, customer.address].filter(Boolean).join(' · ') || 'No contact details'}</p>
        </div>
        <div className="actions">
          <button className="btn" onClick={() => setEditing(true)}>Edit</button>
          <button className="btn danger" onClick={removeCustomer} disabled={deletingCustomer}>{deletingCustomer ? 'Deleting…' : 'Delete'}</button>
        </div>
      </div>
      {error && <p className="error banner">{error}</p>}
      <div className="grid-2 detail">
        <section className="card">
          <span className="muted">Outstanding balance</span>
          <p className={`big ${customer.balance > 0 ? 'owe' : 'paid'}`}>{customer.balance > 0 ? money(customer.balance) : 'Settled'}</p>
          <small className="muted">Credit given {money(customer.credit)} · Paid {money(customer.debit)}</small>
          <form onSubmit={addTx} noValidate className="tx-form">
            <div className="seg" role="group" aria-label="Transaction type">
              <button type="button" className={form.type === 'credit' ? 'on credit' : ''} onClick={() => setForm((prev) => ({ ...prev, type: 'credit' }))}>Gave credit</button>
              <button type="button" className={form.type === 'debit' ? 'on debit' : ''} onClick={() => setForm((prev) => ({ ...prev, type: 'debit' }))}>Got payment</button>
            </div>
            <label>Amount (₹)<input type="number" min="0.01" step="0.01" value={form.amount} onChange={(e) => setForm((prev) => ({ ...prev, amount: e.target.value }))} /></label>
            <label>Date<input type="date" value={form.date} onChange={(e) => setForm((prev) => ({ ...prev, date: e.target.value }))} /></label>
            <label>Note<input value={form.note} maxLength={200} onChange={(e) => setForm((prev) => ({ ...prev, note: e.target.value }))} placeholder="e.g. Rice and oil" /></label>
            {formError && <p className="error" role="alert">{formError}</p>}
            <button className="btn primary wide" disabled={submittingTx}>{submittingTx ? 'Saving…' : form.type === 'credit' ? 'Record credit' : 'Record payment'}</button>
          </form>
        </section>
        <section className="card">
          <h2>History</h2>
          {txs.length === 0 ? <p className="muted">No transactions yet.</p> : (
            <ul className="plain">
              {txs.map((t) => (
                <li key={t._id}>
                  <div>
                    <strong>{t.type === 'credit' ? 'Credit given' : 'Payment received'}</strong>
                    <small className="muted block">{day(t.date)}{t.note ? ` · ${t.note}` : ''}</small>
                  </div>
                  <div className="right">
                    <span className={t.type === 'credit' ? 'owe' : 'paid'}>{t.type === 'credit' ? '+' : '−'}{money(t.amount)}</span>
                    <button className="link" onClick={() => removeTx(t)} aria-label="Delete transaction">Delete</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
      {editing && <CustomerForm initial={customer} onSubmit={async (b) => { await api.updateCustomer(id, b); await load(); }} onClose={() => setEditing(false)} />}
    </>
  );
}