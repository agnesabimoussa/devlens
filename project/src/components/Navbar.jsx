import { useState, useEffect } from 'react';
import styles from './Navbar.module.css';
import logo from '../assets/devlens_logo.png';

export default function Navbar(props) {
    const [imgError, setImgError] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    // call an endpoint that will do and dowload the report
    const exportReport = async (e) => {
        e.preventDefault();
    }

    useEffect(() => {
        setImgError(false);
    }, []);

    const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

    return (
        <header className={styles.header}>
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
                            <li className={styles.navItem}> <a href="/dashboard/overview" className={styles.navLink} onClick={() => setIsMenuOpen(false)}> Overview </a> </li>
                            <li className={styles.navItem}> <a href="/dashboard/comments" className={styles.navLink} onClick={() => setIsMenuOpen(false)}> Comments </a> </li>
                            <li className={styles.navItem}> <a href="/dashboard/settings" className={styles.navLink} onClick={() => setIsMenuOpen(false)}> Settings </a> </li>
                            <li className={styles.navItemMobileOnly}>
                                <button onClick={(e) => { exportReport(e); setIsMenuOpen(false); }} className={styles.exportBtnMobile}> 
                                    Export Report 
                                </button>
                            </li>
                        </ul>
                    </nav>
                </div>

                <div className={styles.rightSection}>
                    <button onClick={exportReport} className={styles.exportBtn}> Export Report </button>
                    <div className={styles.userProfile}>
                        {props.avatarUrl && !imgError && (
                            <div className={styles.profileCircle}>
                                <img
                                    src={props.avatarUrl}
                                    alt={`@${props.name}`}
                                    className={styles.profileImage}
                                    onError={() => setImgError(true)}
                                />
                            </div>
                        )}
                        <span className={styles.userName}>@{props.name}</span>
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