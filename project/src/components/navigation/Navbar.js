import { useState, useEffect, useRef } from 'react';
import styles from './Navbar.module.css';
import logo from '../../assets/devlens_logo.png';
import links from './Navigation';


export default function Navbar() {
    const [imgError, setImgError] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isHidden, setIsHidden] = useState(false);
    const lastScrollYRef = useRef(0);

    // call an endpoint that will do and dowload the report
    const exportReport = async (e) => {
        e.preventDefault();
    }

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
                            {/* <li className={styles.navItemMobileOnly}>
                                <button onClick={(e) => { exportReport(e); setIsMenuOpen(false); }} className={styles.exportBtnMobile}> 
                                    Export Report 
                                </button>
                            </li> */}
                        </ul>
                    </nav>
                </div>

                <div className={styles.rightSection}>
                    {/* <button onClick={exportReport} className={styles.exportBtn}> Export Report </button> */}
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
