import styles from "./CommentCard.module.css";

export default function CommentCard(props) {
    return (
        <li className={styles.commentItem} key={props.key}>
            {props.text}
        </li>
    );
}