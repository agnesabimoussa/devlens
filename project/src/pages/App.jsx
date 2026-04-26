import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Loader from "react-loader-spinner";
import styles from './App.module.css';

// decide which component to show based on session exists or not
export default function App() {
    const [isLoading, setIsLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        let isMounted = true;
        const checkSession = async () => {
            setIsLoading(true);
            try {
                const response = await fetch("/api/sync/check-session");
                const data = await response.json();
                console.log(data);

                if (!isMounted) return;

                if (data.valid) {
                    navigate("/sync", { state: { from: "home", token: data.token } });
                } else {
                    navigate("/login");
                }
            } catch (error) {
                if (isMounted) navigate("/login");
            } finally {
                if (isMounted) setIsLoading(false);
            }
        };
        checkSession();
        return () => {
            isMounted = false;
        };
    }, [navigate]);

    if (isLoading) {
        return (
            <div className={styles.page}>
                <div className={styles.loadingContainer}>
                    <Loader
                        type="TailSpin"
                        height={50}
                        width={50}
                        color="#58a6ff"
                        ariaLabel="loading"
                    />
                    <p className={styles.loadingText}>Verifying session...</p>
                </div>
            </div>
        );
    }

    return null;
}