import Header from "../components/Header";
import styles from "./LoginPage.module.css";
import logo from "../assets/devlens_logo.png";
import { useRef, useState } from "react";
import {useNavigate} from 'react-router-dom';

export default function LoginPage() {
  const tokenRef = useRef(null);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = tokenRef.current.value;
    if (!token) {
        setError('Please enter a valid token');
        return;
    }
    // 1) check format
    const CLASSIC_PAT_REGEX = /^ghp_[A-Za-z0-9]{36,}$/;
    if (!CLASSIC_PAT_REGEX.test(token)) {
        setError('Please enter a valid token');
        return;
    }
    // 2) send to api
    // todo: handle in c# backend instead
    try {
      const response = await fetch("https://api.github.com/user", {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28",
          "User-Agent": "DevLens",
        },
      });
      // handle errors
      if (!response.ok) {
        switch(response.status) {
          case 401:
            setError('Please enter a valid token');
            return;
          case 403:
            setError('Token does not have the required permissions');
            return;
          case 404:
            setError('No permission to get user info for this token');
            return;
          default:
            setError('Something went wrong');
            return;
        }
      }
      const userInfo = await response.json();
      // 3) check token scope
      const scopes = response.headers.get("x-oauth-scopes") || "";
      // read only public repos
      // if (!scopes.includes("repos")) {
        //   setError('Token is missing the "repos" scope. Organization repos will not be visible');
      // }
      // do not read organization repos
      // if (!scopes.includes("read:org")) {
      //   setError('Token is missing the "read:org" scope. Organization repos will not be visible');
      //   return;
      // }
      // mandatory to read user profile
      if (!scopes.includes("read:user")) {
        setError('Token is missing the "read:user" scope. We are not able to read your information');
        return;
      }
      // 4) use userInfo + token
      const login = String(userInfo.login);
      const profile = String(userInfo.avatar_url);
      const name = String(userInfo.name);
      const public_repos = parseInt(userInfo.public_repos);
      const hasRepoScope = scopes.includes("repo");
      const private_repos = hasRepoScope? parseInt(userInfo.total_private_repos) : 0;
      // api call to fetch the pr commets from each repo and send to backend
      // console.log("Authenticated as:", userInfo.login);
      // console.log("Public repos:", userInfo.public_repos);
      // console.log("Private repos:", userInfo.total_private_repos);
      // redirect to dashboard
      navigate('/sync',{
        state:  {token: {token},
                scopes: {scopes},
                public_repos: {public_repos},
                private_repos: {private_repos},
                login: {login},
                name: {name},
                profile: {profile}}
      });
      // handle connection errors
    } catch (err) {
      setError('Network error. Please check your connection and try again');
      return;
    }
  };

  return (
    <main className={styles.page}>
      <Header />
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
            <p>Your token is stored locally only.</p>
            <p>DevLens never sends it to any server.</p>
          </div>
        </form>
      </div>
    </main>
  );
}
