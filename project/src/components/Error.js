import styles from './Error.module.css';

export default function Error(props) {
    return (
        <div className={styles.wrapper}>
            {/* <div className={styles.icon}>⚠️</div> */}
            <p className={styles.text}>
                {props.message ? props.message : "An unexpected error occurred. Please try again later."}
            </p>
        </div>
    );
}