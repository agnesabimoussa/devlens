import styles from './Navbar.module.css';
import logo from '../assets/devlens_logo.png';

export default function Navbar() {
    return (
        <header className={styles.header}>
            <div className={styles.logoSection}>
                <img src={logo} alt="Logo" className={styles.logo} />
                <span className={styles.brandName}>
                    <span className={styles.dev}>Dev</span>
                    <span className={styles.lens}>Lens</span>
                </span>
            </div>

            <nav className={styles.nav}>
                <ul className={styles.navList}>
                    <li className={styles.navItem}> <a href="/dashboard/overview" className={styles.navLink}> Overview </a> </li>
                    <li className={styles.navItem}> <a href="/dashboard/trend" className={styles.navLink}> Trend </a> </li>
                    <li className={styles.navItem}> <a href="/dashboard/comments" className={styles.navLink}> Comments </a> </li>
                    <li className={styles.navItem}> <a href="/dashboard/team" className={styles.navLink}> Team </a> </li>
                    <li className={styles.navItem}> <a href="/dashboard/settings" className={styles.navLink}> Settings </a> </li>
                </ul>
            </nav>

            <div className={styles.rightSection}>
                <a href="/dashboard/sync-settings" className={styles.syncBtn}> Sync </a>
                <div className={styles.profileCircle}>JD</div>
            </div>
        </header>
    );
}