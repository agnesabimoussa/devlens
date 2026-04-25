import { useState, useEffect } from "react";
// import { useNavigate } from "react-router-dom";
import { useNavigate } from 'react-router-dom';
import { useLocation } from 'react-router-dom';
import Loader from "react-loader-spinner";
import styles from "./SyncPage.module.css";
import Header from "../components/Header";
import axios from 'axios';

// useEffect(() => {
//   let isMounted = true; // Track mounting status

//   fetchData().then(data => {
//     if (isMounted) { // Only update state if component is still mounted
//       setData(data);
//     }
//   });

//   return () => {
//     isMounted = false; // Cleanup: set flag to false when component unmounts
//   };
// }, []);

export default function SyncPage() {
  const navigate = useNavigate();
  const [isLoading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const location = useLocation();
  const { token, scopes, public_repos, private_repos, login, name, profile } = location.state || {};

  useEffect(() => {
    let isMounted = true;
    // Call the API inside useEffect so it only runs once
    const payload = {
      token: token.token || token,
      scopes: scopes.scopes || scopes,
      publicRepos: public_repos.public_repos || public_repos,
      privateRepos: private_repos.private_repos || private_repos,
      login: login.login || login,
      name: name.name || name,
      profile: profile.profile || profile
    };
    axios.post('/api/sync/get-user', payload)
      .then((response) => {
        const result = response.data;
        // console.log(response.data);
        // redirect
        setLoading(false);
        // Use a leading slash to navigate from the root
        navigate('/dashboard', { state: { token, scopes, public_repos, private_repos, login, name, profile, result } });
      })
      .catch((error) => {
        setError('Failed to connect to the backend. Please try again later');
        setLoading(false);
      });
    return () => {
      isMounted = false; // Cleanup: set flag to false when component unmounts
    };
  }, [token, scopes, public_repos, private_repos, login, name, profile, navigate]);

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
      </section>
    </main>
  );
}