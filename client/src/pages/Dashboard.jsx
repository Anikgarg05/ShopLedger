import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { api, money } from '../api.js';

const monthLabel = (m) => new Date(m + '-01T00:00:00Z').toLocaleDateString('en-IN', { month: 'short', timeZone: 'UTC' });

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { api.dashboard().then(setData).catch((e) => setError(e.message)); }, []);

  if (error) return <p className="error banner">{error}</p>;
  if (!data) return <p className="muted">Loading…</p>;

  const chart = data.monthly.map((m) => ({ month: monthLabel(m.month), 'Credit given': m.credit, 'Payments received': m.debit }));

  return (
    <>
      <h1>Dashboard</h1>
      <div className="stats">
        <div className="card hero">
          <span>Outstanding balance</span>
          <strong>{money(data.totalOutstanding)}</strong>
          <small>{data.customersOwing} of {data.customerCount} customers owe you</small>
        </div>
        <div className="card">
          <span>Credit given this month</span>
          <strong className="owe">{money(data.thisMonth.credit)}</strong>
        </div>
        <div className="card">
          <span>Payments this month</span>
          <strong className="paid">{money(data.thisMonth.debit)}</strong>
        </div>
      </div>
      <div className="grid-2">
        <section className="card">
          <h2>Last 6 months</h2>
          <div className="chart">
            <ResponsiveContainer>
              <BarChart data={chart}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" tickLine={false} />
                <YAxis tickLine={false} axisLine={false} width={60} />
                <Tooltip formatter={(v) => money(v)} />
                <Legend />
                <Bar dataKey="Credit given" fill="#e11d48" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Payments received" fill="#059669" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="card">
          <h2>Who owes the most</h2>
          {data.topDebtors.length === 0 && <p className="muted">No outstanding balances. Add credit to a customer to see them here.</p>}
          <ul className="plain">
            {data.topDebtors.map((d) => (
              <li key={d.id}>
                <Link to={`/customers/${d.id}`}>{d.name}</Link>
                <span className="owe">{money(d.balance)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}