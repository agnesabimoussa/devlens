import styles from "./SettingsNavbar.module.css";
import links from "../../routes/config";

// based on config.js
export default function SettingsNavbar() {
    return (
        <aside className={styles.sidebar}>
            <nav>
                <ul className={styles.nav}>
                    {links.find(route => route.path === "/dashboard").children.find(route => route.path === "settings").children.map((link, index) => (
                        link.path && (
                            <li key={index} className={styles.item}>
                                <a href={`/dashboard/settings/${link.path}`} className={styles.link}>
                                    {link.path.charAt(0).toUpperCase() + link.path.slice(1)}
                                </a>
                            </li>
                        )
                    ))}
                </ul>
            </nav>
        </aside>
    );
}