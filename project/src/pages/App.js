import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./App.module.css";

export default function App() {
  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;
    const minSplashMs = 0; // Removed delay
    const startedAt = Date.now();

    const go = (path) => {
      const remaining = Math.max(0, minSplashMs - (Date.now() - startedAt));
      setTimeout(() => {
        if (isMounted) navigate(path);
      }, remaining);
    };

    const checkSession = async () => {
      try {
        const response = await fetch("/api/sync/check-session");
        const data = await response.json();
        if (!isMounted) return;

        if (data?.valid) {
          localStorage.setItem("session_token", data.session_token);
          go("/sync");
          return;
        }

        go("/login");
      } catch {
        if (!isMounted) return;
        go("/login");
      }
    };

    checkSession();
    return () => {
      isMounted = false;
    };
  }, [navigate]);

  return (
    <main className={styles.page}>
      {/* Dark background only while redirecting */}
    </main>
  );
}