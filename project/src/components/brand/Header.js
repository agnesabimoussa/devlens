import styles from "./Header.module.css";
import logo from "../../assets/devlens_logo.png";
import React from "react";

export default function Header() {
  return (
    <header className={styles.header} role="banner">
      <div className={styles.brand}>
        <img className={styles.logo} src={logo} alt="DevLens Logo" />
        <p className={styles.title}>
          <span className={styles.nameWrapper}>
            <span className={styles.dev}>Dev</span>
            <span className={styles.lens}>Lens</span>
          </span>
        </p>
      </div>
    </header>
  );
}