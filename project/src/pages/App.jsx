import { useEffect, useState } from "react";
import LoginPage from "./LoginPage";
import SyncPage from "./SyncPage";

// decide which component to show based on session exists or not
export default function App() {
    const [isValid, setValid] = useState(null);
    const [token, setToken] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const checkSession = async () => {
            try {
                const response = await fetch("/api/sync/check-session");
                const data = await response.json();
                console.log(data);
                if (data.valid){
                    setValid(true);
                    setToken(data.token);
                } else {
                    setValid(false);
                }
            } catch (error) {
                setValid(false);
            } finally {
                setIsLoading(false);
            }
        };
        checkSession();
    }, []);

    if (isLoading) {
        return <div>Loading...</div>;
    }

    return (
        <>
            {isValid ? <SyncPage from="home" token={token} /> : <LoginPage />}
        </>
    );
}