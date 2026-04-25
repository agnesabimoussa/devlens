import { useState, useEffect } from "react";
import Loader from "react-loader-spinner";
import styles from "./SyncPage.module.css";
import Header from "../components/Header";
import axios from 'axios';
import DashboardPage from "./DashboardPage";


export default function SyncPage(props) {
  const [isLoading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const handleSync = async(e) => {
    const from = props.from;
    if (from === 'home') {
      const token = props.token;
      console.log(token);
    }
    else if (from === 'login') {
      const userInfo = props.userInfo;
      // console.log(userInfo);
      try {
        const response = await axios.post('/api/sync/get-user', { userInfo });
        console.log(response.data);
      } catch (error) {
        setError('Failed to fetch user information.');
      }
    }
    else {
      setError('Invalid access.');
    }
    setLoading(false);
  }

  useEffect(() => {
    setError(null);
    setLoading(true);
    handleSync();
  }, []);

  return (
    <main className={styles.page}>
      <Header />
      <section className={styles.content}>
        {/* error message*/}
        {error && (
          <div className={styles.errorCard}>
            <p className={styles.errorMessage}>{error}</p>
          </div>
        )}
        {/* loading spinner*/}
        {isLoading && (
          <div className={styles.loadingCard}>
            <p className={styles.message}>
              Connecting to GitHub and loading your profile...
            </p>
            <Loader
              type="TailSpin"
              height={42}
              width={42}
              color="#6ec8ff"
              ariaLabel="loading"
              wrapperClass={styles.spinner}
            />
          </div>
        )}
        {!isLoading && <DashboardPage/>}
      </section>
    </main>
  );
}