import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, money } from '../api.js';
import CustomerForm from '../components/CustomerForm.jsx';

export default function Customers() {
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [adding, setAdding] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const requestIdRef = useRef(0);

  const load = useCallback(async () => {
    const reqId = ++requestIdRef.current;
    try {
      const r = await api.customers({ search, status });
      if (reqId === requestIdRef.current) { setRows(r); setError(''); }
    } catch (e) {
      if (reqId === requestIdRef.current) { setError(e.message); }
    } finally {
      if (reqId === requestIdRef.current) { setLoading(false); }
    }
  }, [search, status]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  return (
    <>
      <div className="page-head">
        <h1>Customers</h1>
        <button className="btn primary" onClick={() => setAdding(true)}>Add customer</button>
      </div>
      <div className="filters">
        <input placeholder="Search by name or phone" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search customers" />
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option value="">All customers</option>
          <option value="owing">Owing money</option>
          <option value="settled">Settled</option>
        </select>
      </div>
      {error && <p className="error banner">{error}</p>}
      {loading ? (
        <p className="muted">Loading…</p>
      ) : rows.length === 0 ? (
        <p className="empty">{search || status ? 'No customers match your filters.' : 'No customers yet. Add your first customer to start a ledger.'}</p>
      ) : (
        <div className="card table-wrap">
          <table>
            <thead>
              <tr><th>Name</th><th>Phone</th><th className="num">Balance</th></tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c._id}>
                  <td><Link to={`/customers/${c._id}`}>{c.name}</Link></td>
                  <td>{c.phone || '—'}</td>
                  <td className={`num ${c.balance > 0 ? 'owe' : 'paid'}`}>{c.balance > 0 ? money(c.balance) : 'Settled'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {adding && (
        <CustomerForm
          onSubmit={async (b) => { await api.createCustomer(b); await load(); }}
          onClose={() => setAdding(false)}
        />
      )}
    </>
  );
}