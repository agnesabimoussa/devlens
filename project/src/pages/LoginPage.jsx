import styles from "./LoginPage.module.css";
import logo from "../assets/devlens_logo.png";
import { useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function LoginPage() {
  const tokenRef = useRef(null);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    const token = tokenRef.current?.value;
    if (!token) {
      setError('Please enter a valid token');
      return;
    }
    const CLASSIC_PAT_REGEX = /^ghp_[A-Za-z0-9]{36,}$/;
    if (!CLASSIC_PAT_REGEX.test(token)) {
      setError('Please enter a valid token');
      return;
    }
    setError(null);
    try {
      const response = await fetch("/api/sync/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ GithubToken: String(token) })
      });

      if (!response.ok) {
        const errorText = await response.text();
        setError(errorText || 'Failed to validate token');
        return;
      }

      const data = await response.json();
      localStorage.setItem("session_token", data.session_token);
      navigate("/sync", { state: { session_token: data.session_token } });
    } catch (err) {
      setError('Network error. Please check your connection and try again');
    }
  };

  useEffect(() => {
    setError(null);
  }, []);

  return (
    <main className={styles.page}>
      <div className={styles.content}>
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

        <p className={styles.subtitle}>
          Connect your GitHub account to start tracking your code review patterns
        </p>

        {error && <p className={styles.errorMessage}>{error}</p>}

        <form onSubmit={handleSubmit} className={styles.formCard}>
          <label className={styles.label}>
            GitHub personal access token
            <input
              className={styles.input}
              type="text"
              placeholder="ghp_xxxxxxxxxxxxx"
              ref={tokenRef}
            />
          </label>
          <p className={styles.tokenHint}>
            Need a token?{" "}
            <a href="https://github.com/settings/tokens/new?scopes=repo,read:org,read:user&description=DevLens" className={styles.link} target="_blank">
              Generate one on GitHub
            </a>{" "}
            {"-> "}
            We've pre-selected the required scopes for you
          </p>
          <button type="submit" className={styles.button}>Connect GitHub</button>
          <div className={styles.divider} />
          <div className={styles.notice}>
            <p>Your token is stored locally only. We never send it to any server. </p>
          </div>
        </form>
      </div>
    </main>
  );
}
