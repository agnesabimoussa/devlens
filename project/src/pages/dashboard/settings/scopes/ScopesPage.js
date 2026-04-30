import styles from "./ScopesPage.module.css";
import SettingsNavbar from '../../../../components/navigation/SettingsNavbar';
import Navbar from '../../../../components/navigation/Navbar';
import Loader from '../../../../components/loader/Loader';
import Error from "../../../../components/error/Error";
import { Badge, Text } from "@tremor/react";
import { useState, useEffect } from "react";

export default function ScopesPage() {
    const [isLoading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [scopes, setScopes] = useState([]);

    const requiredScopes = [
        { id: "read:user", name: "read:user", description: "Read your profile info" },
        { id: "repo", name: "repo", description: "Access private repos" },
        { id: "read:org", name: "read:org", description: "Access org repos" }
    ];

    useEffect(() => {
        const fetchScopes = async () => {
            setLoading(true);
            setError(null);
            const session_token = localStorage.getItem("session_token");
            if (!session_token) {
                setError("You must be logged in to view token scopes.");
                setLoading(false);
                return;
            }
            try {
                const response = await fetch('/api/sync/get-scopes', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ SessionToken: session_token })
                });
                if (!response.ok) {
                    setError("Failed to load token scopes. Please try again later.");
                    setLoading(false);
                    return;
                }
                const data = await response.json();
                setScopes(data || []);
            }
            catch (err) {
                setError("Failed to load token scopes. Please try again later.");
            }
            finally {
                setLoading(false);
            }
        };

        fetchScopes();
    }, []);

    const missingScopesCount = requiredScopes.filter(rs => !scopes.includes(rs.name)).length;

    return (
        <div className={styles.page}>
            <Navbar />
            <header className={styles.header}>
                <h3>Settings</h3>
                <p>Manage your account, token, repositories and preferences</p>
            </header>
            <div className={styles.container}>
                <SettingsNavbar />
                <section className={styles.mainContent}>
                    <div>
                        <Text className="text-white font-semibold text-lg mb-4">Token permission scopes</Text>
                        
                        {isLoading ? (
                            <Loader message="Checking permissions..." />
                        ) : error ? (
                            <Error message={error} />
                        ) : (
                            <>
                                <div className={styles.scopeList}>
                                    {requiredScopes.map((rs) => {
                                        const isGranted = scopes.includes(rs.name);
                                        return (
                                            <div key={rs.id} className={styles.scopeItem}>
                                                <div className={styles.scopeInfo}>
                                                    <span className={styles.scopeName}>{rs.name}</span>
                                                    <span className={styles.scopeDesc}>{rs.description}</span>
                                                </div>
                                                <div>
                                                    <Badge 
                                                        color={isGranted ? "emerald" : "red"} 
                                                        className="rounded-full px-4"
                                                    >
                                                        {isGranted ? "granted" : "missing"}
                                                    </Badge>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                {missingScopesCount > 0 && (
                                    <div className={styles.warningBox}>
                                        <span className={styles.warningTitle}>{missingScopesCount} scope{missingScopesCount > 1 ? 's' : ''} missing</span>
                                        <p className={styles.warningText}>
                                            {scopes.includes('read:org') 
                                                ? "Some permissions are missing. Regenerate your token on GitHub to grant full access."
                                                : "Organization repos are hidden. Regenerate your token with read:org to include them."
                                            }
                                        </p>
                                    </div>
                                )}

                                <div className={styles.buttonGroup}>
                                    <button 
                                        className={styles.githubBtn}
                                        onClick={() => window.open('https://github.com/settings/tokens/new?scopes=repo,read:user,read:org&description=Devlens', '_blank')}
                                    >
                                        Regenerate token on GitHub
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </section>
            </div>
        </div>
    );
}
