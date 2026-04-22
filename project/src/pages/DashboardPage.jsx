import styles from './DashboardPage.module.css';
import Navbar from '../components/Navbar';
import { useEffect } from 'react';
import { useLocation, Outlet } from 'react-router-dom';

export default function DashboardPage() {
  const location = useLocation();
  const { token, scopes, public_repos, private_repos, login, name, profile, result } = location.state || {};
  console.log(result);

  return (
    <main className={styles.page}>
      <Navbar />
      <div className={styles.content}>
        <Outlet context={{ result }} />
        <h1>Dashboard</h1>
        <p>Your dashboard content goes here.</p>
      </div>
    </main>
  );
}
