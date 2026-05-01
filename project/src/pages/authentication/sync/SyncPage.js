import { useState, useEffect } from "react";
import {useNavigate } from "react-router-dom";
import styles from "./SyncPage.module.css";
import axios from 'axios';
import Loader from "../../../components/loader/Loader";
import Slogan from "../../../components/brand/Slogan";
import Error from "../../../components/error/Error";

export default function SyncPage() {
  const [isLoading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const handleSync = async () => {
      // Access state passed via navigate or fallback to localStorage
      const session_token = localStorage.getItem("session_token");

      if (!session_token) {
        if (isMounted) {
          setError('Invalid access: Session token missing.');
          setLoading(false);
        }
        return;
      }

      try {
        // Consolidated endpoint handles both new logins and returning sessions
        const response = await axios.post('/api/sync/get-user', { SessionToken: session_token });

        if (isMounted && response.data) {
          console.log("Sync complete:", response.data);
          navigate("/dashboard/overview");
        }
      } catch (error) {
        if (isMounted) {
          setError(error.response?.data || 'We couldn’t sync your GitHub data right now. Please try again, or disconnect and reconnect your token.');
          setLoading(false);
        }
      }
    };

    setError(null);
    setLoading(true);
    handleSync();

    return () => {
      isMounted = false;
    };
  }, [navigate, attempt]);

  return (
    <main className={styles.page}>
      <section className={styles.content}>
        {/* Slogan */}
        <Slogan />

        {/* error message*/}
        {error && (
          <>
            <Error message={error} />
            <div className={styles.actions}>
              <button className={styles.primaryBtn} onClick={() => setAttempt((v) => v + 1)}>
                Try again
              </button>
              <button className={styles.secondaryBtn} onClick={() => navigate("/login")}>
                Back to login
              </button>
            </div>
          </>
        )}

        {/* loading */}
        {isLoading && !error && (
          <div className={styles.loadingContainer}>
            <Loader
              variant="inline"
              message="Syncing your GitHub repositories and review comments…"
              detail="This may take a moment depending on how many repositories you have."
            />
          </div>
        )}
      </section>
    </main>
  );
}
