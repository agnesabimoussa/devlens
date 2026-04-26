import styles from './DashboardPage.module.css';
import Navbar from '../components/Navbar';
import { useEffect, useState } from 'react';

export default function DashboardPage() {
  // reloading this page should refetch from github
  const [error, setError] = useState(null);

  const loadData = async () => {

  }

  const reloadData = () => {

  }

  useEffect(() => {
    setError(null);
    reloadData();
  }, []);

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
