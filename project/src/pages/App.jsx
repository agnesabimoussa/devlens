import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from './App.module.css';
import Loader from "../components/loader/Loader";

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

                if (!isMounted) return;

                if (data.valid) {
                    localStorage.setItem("session_token", data.session_token);
                    navigate("/sync");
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
            <Loader message="Checking session..." />
        );
    }

    return null;
}