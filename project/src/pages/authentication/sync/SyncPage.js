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
          setError(error.response?.data || 'Failed to sync with GitHub. Please logout and try again.');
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
  }, [navigate]);

  return (
    <main className={styles.page}>
      <section className={styles.content}>
        {/* Slogan */}
        {(isLoading || error) && <Slogan />}

        {/* error message*/}
        {error && (
          <Error message={error} />
        )}

        {/* loading spinner without card wrapper */}
        {isLoading && !error && (
          <div className="flex flex-col items-center gap-6 mt-20">
            <Loader message="Syncing your GitHub data..." />
          </div>
        )}
      </section>
    </main>
  );
}