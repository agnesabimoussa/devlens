import styles from './Loader.module.css';
import {TailSpin} from 'react-loader-spinner';

export default function Loader (props) {
    return (
        <div className={styles.wrapper}>
            <TailSpin
                height="45"
                width="45"
                color="#6ec8ff"
                ariaLabel="loading"
            />
            {props.message ? (
                <p className={styles.text}>{props.message}</p>
            ) : (
                <p className={styles.text}>Loading data...</p>
            )}
        </div>
    );
}