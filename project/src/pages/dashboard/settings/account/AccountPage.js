import styles from './AccountPage.module.css';
import Navbar from '../../../../components/navigation/Navbar';
import {Title, Text} from '@tremor/react';
import {useState, useEffect, useRef} from 'react';
import {useNavigate} from 'react-router-dom';
import SettingsNavbar from '../../../../components/navigation/SettingsNavbar';
import Loader from '../../../../components/loader/Loader';
import Error from "../../../../components/error/Error";

// account settings
export default function AccountPage() {
    const [isLoading, setIsLoading] = useState(true);
    const [isSyncing, setIsSyncing] = useState(false);
    const [isDisconnecting, setIsDisconnecting] = useState(false);
    const [error, setError] = useState(null);
    const [login, setLogin] = useState(null);
    const [displayName, setDisplayName] = useState(null);
    const [publicRepos, setPublicRepos] = useState(0);
    const [privateRepos, setPrivateRepos] = useState(0);
    const [lastSynced, setLastSynced] = useState(null);
    const navigate = useNavigate();
    const tokenInputRef = useRef(null);

    // fetch from github again
    // on every dashboard refresh, we refetch
    const handleSync = async (e) => {
        e.preventDefault();
        if (isSyncing) return;
        const token = tokenInputRef.current.value.trim();
        if (!token) {
        setError('Please enter a GitHub token to sync.');
        return;
        }
        const CLASSIC_PAT_REGEX = /^ghp_[A-Za-z0-9]{36,}$/;
        if (!CLASSIC_PAT_REGEX.test(token)) {
        setError('That token doesn’t look valid. Please paste a GitHub classic token that starts with ghp_.');
        return;
        }
        try {
            setIsSyncing(true);
            setError(null);
            const response = await fetch('/api/sync/update-token', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    SessionToken: localStorage.getItem("session_token"),
                    GithubToken: token
                })
            });
            if (!response.ok) {
                const errorData = await response.text();
                setError(errorData || 'Failed to update token. Please check your token and try again.');
                return;
            }
            // Success - reload settings to show "Last synced" update etc.
            tokenInputRef.current.value = "";
            await loadUserSettings();
        }
        catch {
            setError('Network error. Please check your connection and try again.');
            return;
        } finally {
            setIsSyncing(false);
        }
    }

    // disconnect account, clear token, clear data, redirect to login
    const handleDisconnect = async (e) => {
        e.preventDefault();
        if (isDisconnecting) return;
        try {
            setIsDisconnecting(true);
            setError(null);
            const response = await fetch('/api/sync/logout', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    SessionToken: localStorage.getItem("session_token")
                })
            });
            if (!response.ok) {
                setError(`Error connecting to server`);
                return;
            }
            // clear local storage and state
            localStorage.removeItem("session_token");
            localStorage.removeItem("avatarUrl");
            localStorage.removeItem("name");
            navigate('/login');
        }
        catch(err) {
            setError("Failed to disconnect GitHub account. Please try again later.");
        } finally {
            setIsDisconnecting(false);
        }
    }

    // fetch user settings from backend
    const loadUserSettings = async () => {
        // reset state before loading
        setIsLoading(true);
        setError(null);
        setLogin(null);
        setDisplayName(null);
        setPublicRepos(0);
        setPrivateRepos(0);
        setLastSynced(null);
        try {
            const response = await fetch('/api/sync/account-settings', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    SessionToken: localStorage.getItem("session_token")
                })
            });
            if (!response.ok) {
                setError(`Error connecting to server`);
                return;
            }
            const settings = await response.json();
            setLogin(settings.login);
            setDisplayName(settings.displayName);
            setPublicRepos(settings.publicRepos);
            setPrivateRepos(settings.privateRepos);
            setLastSynced(settings.lastSynced ? new Date(settings.lastSynced).toLocaleString("en-LB", { timeZone: "Asia/Beirut" }) : "Never");
        }
        catch(err) {
            setError("Failed to load account settings. Please try again later.");
        }
        finally {
            setIsLoading(false);
        }
    }

    useEffect(() => {
        loadUserSettings();
    }, []);

    return (
        <main className={styles.page}>
            {/* Links */}
            <Navbar />

            <div className={styles.header}>
            <div className="w-full max-w-6xl mx-auto">
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 gap-2">
                    {/* Title */}
                    <div>
                        <Title className="text-2xl font-bold text-white tracking-tight"> Settings </Title>
                        <Text className="text-zinc-500 mt-1 text-sm">
                        Manage your account, token, preferences and repositories
                        </Text>
                    </div>
                </div>
            </div>
            </div>

            <div className={styles.container}>
                {/* side links */}
                <SettingsNavbar />

                {/* main content */}
                <section className={styles.mainContent}>
                    <div className={styles.contentHeader}>
                        <h3>GitHub account</h3>
                    </div>

                    {isLoading ? (
                        <Loader message="Loading account details..." />
                    ) : error || !login ? (
                        <div className="py-10">
                            <Error message={error || "Connection failed: Could not retrieve account data."} />
                        </div>
                    ) : (
                        <div className={styles.infoGrid}>
                            <div className={styles.infoRow}>
                                <span>Connected as</span>
                                <span className={styles.highlight}>@{login}</span>
                            </div>
                            <div className={styles.infoRow}>
                                <span>Display name</span>
                                <span>{displayName || login}</span>
                            </div>
                            <div className={styles.infoRow}>
                                <span>Token</span>
                                <div className={styles.inputWrapper}>
                                    <input 
                                        type="password" 
                                        placeholder="Enter new GitHub token"
                                        className={styles.tokenInput}
                                        ref={tokenInputRef}
                                    /> 
                                </div>
                            </div>
                            <div className={styles.infoRow}>
                                <span>Public repos</span>
                                <span>{publicRepos}</span>
                            </div>
                            <div className={styles.infoRow}>
                                <span>Private repos</span>
                                <span>{privateRepos}</span>
                            </div>
                            <div className={styles.infoRow}>
                                <span>Last synced</span>
                                <span>{lastSynced}</span>
                            </div>
                        </div>
                    )}

                    {(isSyncing || isDisconnecting) && (
                        <div className={styles.actionNotice}>
                            <Loader
                                variant="inline"
                                message={isDisconnecting ? "Disconnecting your account…" : "Syncing your GitHub data…"}
                                detail={isDisconnecting ? "Cleaning up your local DevLens data." : "Fetching repositories and review comments."}
                            />
                        </div>
                    )}

                    <div className={styles.buttonGroup}>
                        <button className={styles.primaryBtn} onClick={handleSync} disabled={isLoading || isSyncing || isDisconnecting}>
                            {isSyncing ? "Syncing…" : "Sync now"}
                        </button>
                        <button className={styles.dangerBtn} onClick={handleDisconnect} disabled={isLoading || isSyncing || isDisconnecting}>
                            {isDisconnecting ? "Disconnecting…" : "Disconnect account"}
                        </button>
                    </div>
                </section>
            </div>
        </main>
    );
}
