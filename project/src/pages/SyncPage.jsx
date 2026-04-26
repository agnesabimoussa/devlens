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

  const handleSync = async () => {
    // Access state passed via navigate (from App.jsx or LoginPage.jsx)
    const { from, token, userInfo } = location.state || {};

    let userData = null;

    if (from === 'home') {
      try {
        const response = await axios.post('/api/sync/get-user-from-token', { SessionToken: token });
        userData = response.data;
      } catch (error) {
        setError('Failed to fetch user information.');
        setLoading(false);
        return;
      }
    }
    else if (from === 'login') {
      try {
        const response = await axios.post('/api/sync/get-user', {
          Token: userInfo.token,
          Login: userInfo.login,
          Profile: userInfo.profile,
          Name: userInfo.name,
          PublicRepos: userInfo.public_repos,
          PrivateRepos: userInfo.private_repos,
          Scopes: userInfo.scopes
        });
        userData = response.data;
      } catch (error) {
        setError(error.response?.data || 'Failed to fetch user information.');
        setLoading(false);
        return;
      }
    }
    else {
      setError('Invalid access.');
      setLoading(false);
      return;
    }
    console.log(userData);
    if (userData) {
      navigate("/dashboard");
    }
  }

  useEffect(() => {
    setError(null);
    setLoading(true);
    handleSync();
  }, []);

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