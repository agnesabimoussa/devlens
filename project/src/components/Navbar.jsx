import styles from './Navbar.module.css';
import logo from '../assets/devlens_logo.png';

export default function Navbar(props) {
    // call an endpoint that will do and dowload the report
    const exportReport = async (e) => {
        e.preventDefault();
    }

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
                    <li className={styles.navItem}> <a href="/dashboard/comments" className={styles.navLink}> Comments </a> </li>
                    <li className={styles.navItem}> <a href="/dashboard/settings" className={styles.navLink}> Settings </a> </li>
                </ul>
            </nav>

            <div className={styles.rightSection}>
                <button onClick={exportReport} className={styles.exportBtn}> Export Report </button>
                <div className={styles.profileCircle}>
                    <img src={props.avatarUrl} alt={props.name} className={styles.profileImage} />
                </div>
            </div>
        </header>
    );
}