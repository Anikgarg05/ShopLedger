import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Layout() {
  const { user, logout } = useAuth();
  return (
    <div className="shell">
      <nav className="sidebar">
        <div className="brand">ShopLedger</div>
        <NavLink to="/" end>Dashboard</NavLink>
        <NavLink to="/customers">Customers</NavLink>
        <div className="sidebar-foot">
          <strong>{user.shopName || user.name}</strong>
          <span>{user.email}</span>
          <button onClick={logout}>Log out</button>
        </div>
      </nav>
      <main className="content"> <Outlet /> </main>
    </div>
  );
}