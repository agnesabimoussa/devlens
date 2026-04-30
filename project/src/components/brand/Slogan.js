import styles from './Slogan.module.css';
import logo from "../../assets/devlens_logo.png";

export default function Slogan() {
    return (
        <div className={styles.hero}>
            <img className={styles.heroLogo} src={logo} alt="DevLens logo" />
            <div className={styles.heroText}>
                <p className={styles.brandName}>
                    <span className={styles.dev}>Dev</span>
                    <span className={styles.lens}>Lens</span>
                </p>
                <p className={styles.slogan}>DEVELOPER GROWTH</p>
            </div>
        </div>
    );
}