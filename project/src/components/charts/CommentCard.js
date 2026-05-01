import styles from "./CommentCard.module.css";

export default function CommentCard(props) {
    const comment = props.comment;
    const text = typeof comment === "string" ? comment : (comment?.body ?? "");
    const givenBy = typeof comment === "object" ? comment?.givenBy : null;
    const filePath = typeof comment === "object" ? comment?.filePath : null;
    const pullRequestUrl = typeof comment === "object" ? comment?.pullRequestUrl : null;
    const createdAt = typeof comment === "object" ? comment?.createdAt : null;

    const segments = (() => {
        if (!text) return [];
        const parts = String(text).split("```");
        return parts.map((part, index) => ({
            type: index % 2 === 1 ? "code" : "text",
            content: part
        }));
    })();

    const createdAtLabel = (() => {
        if (!createdAt) return null;
        const date = new Date(createdAt);
        if (Number.isNaN(date.getTime())) return String(createdAt);
        return date.toLocaleString("en-LB", { timeZone: "Asia/Beirut" });
    })();

    return (
        <li className={styles.commentItem}>
            {(givenBy || filePath || pullRequestUrl || createdAtLabel) && (
                <div className={styles.meta}>
                    <div className={styles.metaLeft}>
                        {givenBy && <span className={styles.metaChip}>@{givenBy}</span>}
                        {filePath && <span className={styles.metaPath}>{filePath}</span>}
                    </div>
                    <div className={styles.metaRight}>
                        {createdAtLabel && <span className={styles.metaTime}>{createdAtLabel}</span>}
                        {pullRequestUrl && (
                            <a className={styles.metaLink} href={pullRequestUrl} target="_blank" rel="noreferrer">
                                Open PR
                            </a>
                        )}
                    </div>
                </div>
            )}

            <details className={styles.details}>
                <summary className={styles.summary}>
                    <span className={styles.preview}>
                        {String(text).replace(/\s+/g, " ").trim().slice(0, 140) || "View comment"}
                        {String(text).trim().length > 140 ? "…" : ""}
                    </span>
                    <span className={styles.toggleHint}>Show</span>
                </summary>

                <div className={styles.body}>
                    {segments.length === 0 ? (
                        <span className={styles.empty}>Empty comment</span>
                    ) : (
                        segments.map((seg, idx) =>
                            seg.type === "code" ? (
                                <pre key={idx} className={styles.codeBlock}>
                                    <code>{seg.content.trim()}</code>
                                </pre>
                            ) : (
                                <p key={idx} className={styles.textBlock}>{seg.content}</p>
                            )
                        )
                    )}
                </div>
            </details>
        </li>
    );
}
