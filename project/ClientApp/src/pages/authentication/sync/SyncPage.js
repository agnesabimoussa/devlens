import { useState, useEffect } from "react";
import {useNavigate } from "react-router-dom";
import styles from "./SyncPage.module.css";
import axios from 'axios';
import logo from "../../../assets/devlens_logo.png";
import Loader from "../../../components/loader/Loader";
import Error from "../../../components/error/Error";

const TIPS = [
  "DevLens groups your review comments by classification to help you spot patterns in your coding style.",
  "You can exclude specific repositories from your dashboard in the settings page.",
  "Did you know? Consistent naming conventions can reduce review comments by up to 30%.",
  "The Dashboard highlights your top issue category to help you focus your learning path.",
  "The Comments Library is a great place to review all feedback you've received across different projects."
];

export default function SyncPage() {
  const [isLoading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const [attempt, setAttempt] = useState(0);
  const [currentTip, setCurrentTip] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTip((prev) => (prev + 1) % TIPS.length);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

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
          // console.log(response.data);
          navigate("/dashboard/overview");
        }
      } catch (error) {
        if (isMounted) {
          setError(error.response?.data || 'We couldn\'t sync your GitHub data right now. Please try again, or disconnect and reconnect your token.');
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
        <div className={styles.branding}>
          <img src={logo} alt="DevLens Logo" className={styles.logo} />
          <span className={styles.devLens}>
            <span className={styles.dev}>Dev</span>
            <span className={styles.lens}>Lens</span>
          </span>
        </div>

        {/* error message*/}
        {error ? (
          <div className={styles.errorContainer}>
            <Error message={error} />
            <div className={styles.actions}>
              <button className={styles.primaryBtn} onClick={() => setAttempt((v) => v + 1)}>
                Try again
              </button>
              <button className={styles.secondaryBtn} onClick={() => navigate("/login")}>
                Back to login
              </button>
            </div>
          </div>
        ) : (
          /* loading state */
          <div className={styles.syncCard}>
            <div className={styles.loaderWrapper}>
              <Loader
                noCard
                size={60}
                message="Analyzing your GitHub profile"
              />
            </div>
            
            <div className={styles.tipSection}>
              <div className={styles.tipLabel}>PRO TIP</div>
              <div className={styles.tipText} key={currentTip}>
                {TIPS[currentTip]}
              </div>
            </div>

            <div className={styles.progressStatus}>
              This may take a minute for large accounts...
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
