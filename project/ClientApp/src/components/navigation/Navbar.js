import { useState, useEffect, useRef } from 'react';
import styles from './Navbar.module.css';
import logo from '../../assets/devlens_logo.png';
import links from './Navigation';


export default function Navbar({token}) {
    const [imgError, setImgError] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isHidden, setIsHidden] = useState(false);
    const lastScrollYRef = useRef(0);
    const [isSyncing, setIsSyncing] = useState(false);

    // call an endpoint that will do and dowload the report
    const exportReport = async (e) => {
        e.preventDefault();
    }

    const handleSync = async () => {
        setIsSyncing(true);
        const session_token = token || localStorage.getItem("session_token");
        if (!session_token) {
            console.error("No token for sync");
            setIsSyncing(false);
            return;
        }

        try {
        // Step 1: Trigger GitHub Sync
        const userResponse = await fetch('/api/sync/get-user', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${session_token}`
            },
            body: JSON.stringify({ SessionToken: session_token })
        });

        if (!userResponse.ok) {
            console.error('Failed to sync with GitHub');
            setIsSyncing(false);
            return;
        }

        // Step 2: Ensure Dashboard Data is fresh 
        const dashboardResponse = await fetch('/api/sync/dashboard-data', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${session_token}`
            },
            body: JSON.stringify({ SessionToken: session_token })
        });

        if (dashboardResponse.ok) {
            window.location.reload();
        }
        } catch (error) {
            console.error('Sync process failed:', error);
        }
        finally {
            setIsSyncing(false);
        }
    };

    useEffect(() => {
        setImgError(false);
    }, []);

    useEffect(() => {
        const onScroll = () => {
            const scrollY = window.scrollY || 0;
            const last = lastScrollYRef.current;
            const isScrollingDown = scrollY > last;

            // Hide only after user starts scrolling and is moving down
            if (scrollY > 80 && isScrollingDown) {
                setIsHidden(true);
                setIsMenuOpen(false);
            } else {
                setIsHidden(false);
            }

            lastScrollYRef.current = scrollY;
        };

        lastScrollYRef.current = window.scrollY || 0;
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

    return (
        <header className={`${styles.header} ${isHidden ? styles.hidden : ''}`}>
            <div className={styles.navContainer}>
                <div className={styles.logoSection}>
                    <img src={logo} alt="Logo" className={styles.logo} />
                    <span className={styles.brandName}>
                        <span className={styles.dev}>Dev</span>
                        <span className={styles.lens}>Lens</span>
                    </span>
                </div>

                <div className={`${styles.navContent} ${isMenuOpen ? styles.navContentOpen : ''}`}>
                    <nav className={styles.nav}>
                        <ul className={styles.navList}>
                            {links.map((link, index) => (
                                <li className={styles.navItem} key={index}>
                                    <a href={link.path} className={styles.navLink} onClick={() => setIsMenuOpen(false)}>
                                        {link.label}
                                    </a>
                                </li>
                            ))}
                            <li className={styles.navItemSyncMobile}>
                                <button 
                                    onClick={() => { handleSync(); setIsMenuOpen(false); }} 
                                    className={`${styles.syncBtnMobile} ${isSyncing ? styles.syncing : ''}`}
                                    disabled={isSyncing}
                                > 
                                    {isSyncing ? 'Syncing...' : 'Sync Data'}
                                </button>
                            </li>
                        </ul>
                    </nav>
                </div>

                <div className={styles.rightSection}>
                    <button 
                        onClick={handleSync} 
                        className={`${styles.syncBtn} ${isSyncing ? styles.syncing : ''}`}
                        disabled={isSyncing}
                    > 
                        {isSyncing ? 'Syncing...' : 'Sync'} 
                    </button>
                    <div className={styles.userProfile}>
                        {localStorage.getItem("avatarUrl") && !imgError && (
                            <div className={styles.profileCircle}>
                                <img
                                    src={localStorage.getItem("avatarUrl")}
                                    alt={`@${localStorage.getItem("name")}'s profile`}
                                    className={styles.profileImage}
                                    onError={() => setImgError(true)}
                                />
                            </div>
                        )}
                        <span className={styles.userName}>@{localStorage.getItem("name")}</span>
                    </div>
                </div>

                <button className={styles.menuButton} onClick={toggleMenu} aria-label="Toggle menu">
                    <div className={`${styles.hamburger} ${isMenuOpen ? styles.hamburgerOpen : ''}`}>
                        <span></span>
                        <span></span>
                        <span></span>
                    </div>
                </button>
            </div>
        </header>
    );
}
