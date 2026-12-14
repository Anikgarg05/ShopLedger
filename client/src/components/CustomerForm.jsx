import { useState } from 'react';
import Modal from './Modal.jsx';

export default function CustomerForm({ initial, onSubmit, onClose }) {
  const [form, setForm] = useState({ name: initial?.name || '', phone: initial?.phone || '', address: initial?.address || '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    if (!form.name.trim()) return setError('Enter the customer’s name.');
    setBusy(true);
    try { await onSubmit(form); onClose(); } catch (err) { setError(err.message); setBusy(false); }
  }

  return (
    <Modal title={initial ? 'Edit customer' : 'Add customer'} onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <label>Name <input value={form.name} onChange={set('name')} autoFocus maxLength={60} /></label>
        <label>Phone <input value={form.phone} onChange={set('phone')} inputMode="tel" /></label>
        <label>Address <input value={form.address} onChange={set('address')} maxLength={200} /></label>
        {error && <p className="error" role="alert">{error}</p>}
        <div className="actions">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button className="btn primary" disabled={busy}>{initial ? 'Save changes' : 'Add customer'}</button>
        </div>
      </form>
    </Modal>
  );
}