import styles from './Error.module.css';

export default function Error(props) {
    return (
        <div className={styles.wrapper} role="alert">
            <div className={styles.icon} aria-hidden="true">!</div>
            <p className={styles.text}>
                {props.message ? props.message : "An unexpected error occurred. Please try again later."}
            </p>
        </div>
    );
}