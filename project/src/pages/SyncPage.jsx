import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Loader from "react-loader-spinner";
import styles from "./SyncPage.module.css";
import axios from 'axios';
import logo from "../assets/devlens_logo.png";

export default function SyncPage() {
  const [isLoading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;

    const handleSync = async () => {
      // Access state passed via navigate or fallback to localStorage
      const session_token = location.state?.session_token || localStorage.getItem("session_token");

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
          navigate("/dashboard", { state: { SessionToken: session_token } });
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
  }, [location.state, navigate]);

  return (
    <main className={styles.page}>
      <section className={styles.content}>
        {/* logo and slogan for consistency with login page */}
        {(isLoading || error) && (
          <div className={styles.hero}>
            <img className={styles.heroLogo} src={logo} alt="DevLens logo" />
            <div className={styles.heroText}>
              <p className={styles.brandName}>
                <span className={styles.dev}>Dev</span>
                <span className={styles.lens}>Lens</span>
              </p>
              <p className={styles.slogan}>DEVELOPER GROWTH</p>
            </div>
          </div>
        )}

        {/* error message*/}
        {error && (
          <div className={styles.errorCard}>
            <p className={styles.errorMessage}>{error}</p>
          </div>
        )}

        {/* loading spinner without card wrapper */}
        {isLoading && !error && (
          <div className={styles.loadingContainer}>
            <Loader
              type="TailSpin"
              height={50}
              width={50}
              color="#58a6ff"
              ariaLabel="loading"
              wrapperClass={styles.spinner}
            />
            <p className={styles.message}>
              Connecting to GitHub and loading your profile...
            </p>
          </div>
        )}
      </section>
    </main>
  );
}