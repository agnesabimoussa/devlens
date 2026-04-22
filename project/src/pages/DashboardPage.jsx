import styles from './DashboardPage.module.css';
import Navbar from '../components/Navbar';
import { useEffect } from 'react';

// a function that gets the user info - api/sync/results
// const getUserInfo = async() {
// }


export default function DashboardPage() {
  // getUserInfo();
  return (
    <main className={styles.page}>
      <Navbar />
      <div className={styles.content}>
        <h1>Dashboard</h1>
        <p>Your dashboard content goes here.</p>
      </div>
    </main>
  );
}
