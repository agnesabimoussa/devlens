import styles from './Loader.module.css';
import {TailSpin} from 'react-loader-spinner';

export default function Loader (props) {
    const variant = props.variant === "inline" || props.noCard ? "inline" : "card";
    const size = Number.isFinite(props.size) ? props.size : 45;
    const message = props.message || "Loading…";

    return (
        <div className={variant === "inline" ? styles.inlineWrapper : styles.wrapper}>
            <TailSpin
                height={String(size)}
                width={String(size)}
                color="#6ec8ff"
                ariaLabel="loading"
            />
            <p className={styles.text}>{message}</p>
            {props.detail ? (
                <p className={styles.detail}>{props.detail}</p>
            ) : null}
        </div>
    );
}
