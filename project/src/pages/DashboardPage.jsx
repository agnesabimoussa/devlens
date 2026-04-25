import styles from './DashboardPage.module.css';
import Navbar from '../components/Navbar';
import { useEffect, useState } from 'react';

export default function DashboardPage() {
  const [error, setError] = useState(null);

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
