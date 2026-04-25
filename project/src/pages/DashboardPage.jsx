import styles from './DashboardPage.module.css';
import Navbar from '../components/Navbar';
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

export default function DashboardPage() {
  const location = useLocation();
  const [error, setError] = useState(null);
  const { token, scopes, public_repos, private_repos, login, name, profile, result } = location.state || {};
  // console.log(result);

    // Check if result is null/undefined OR an empty object/array
    if (!result || (typeof result === 'object' && Object.keys(result).length === 0)) {
      setError("No data to display. Create some pull requests in repositories and come back later!");
    }

  return (
    <main className={styles.page}>
      <Navbar />
      <div className={styles.content}>
        {error ? (
          <div className={styles.errorCard}>
            <p className={styles.errorMessage}>{error}</p>
          </div>
        ) : (
          <>
            <h1>Dashboard</h1>
            <p>Your dashboard content goes here.</p>
          </>
        )}
      </div>
    </main>
  );
}
