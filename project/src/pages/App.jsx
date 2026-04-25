import { useEffect, useState } from "react";
import LoginPage from "./LoginPage";
import DashboardPage from "./DashboardPage";


export default function App() {
    const [isValid, setValid] = useState(null);
    // decide which component to show based on session exists or not
    useEffect(() => {
        const checkSession = async () => {
            try {
                const response = await fetch("/api/sync/check-session");
                const data = await response.json();
                console.log(data);
                if (data.valid) {
                    setValid(true);
                } else {
                    setValid(false);
                }
            } catch (error) {
                console.error("Session check failed:", error);
                setValid(false);
            }
        };

        checkSession();
    }, []);

    return (
        <div>
            {/* {isValid == null && <div>Loading...</div>} */}
            {isValid == false && <LoginPage />}
            {isValid == true && <DashboardPage />}
        </div>
    );
}