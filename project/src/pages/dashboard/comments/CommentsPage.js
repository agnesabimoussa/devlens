import { useState, useEffect } from 'react';
import axios from 'axios';
import styles from './CommentsPage.module.css';
import Navbar from '../../../components/navigation/Navbar';
import Error from "../../../components/error/Error";
import Loader from "../../../components/loader/Loader";
import CommentCard from "../../../components/charts/CommentCard";

// this page displays all comments received, grouped by repo
export default function CommentsPage() {
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [commentsData, setCommentsData] = useState({});
    const [avatarUrl, setAvatarUrl] = useState(localStorage.getItem("avatarUrl"));
    const [name, setName] = useState(localStorage.getItem("name"));

    const loadComments = async () => {
        try {
            const sessionToken = localStorage.getItem("session_token");
            const response = await axios.post('/api/sync/comments-data', {
                SessionToken: sessionToken
            });
            if (response.data) {
                setCommentsData(response.data);
            } else {
                setError('Failed to load comments. Please try again later.');
            }
        } catch (err) {
            setError('Failed to load comments. Please try again later.');
        } finally {
            setIsLoading(false);
        }
    }

    useEffect(() => {
        setIsLoading(true);
        setError(null);
        setCommentsData({});
        loadComments();
    }, []);

    return (
        <main className={styles.page}>
            {/* Navigation bar */}
            <Navbar avatarUrl={avatarUrl} name={name} />
            <div className={styles.content}>

                {/* Title */}
                <header className="mb-10">
                    <h1 className="text-2xl font-bold text-white tracking-tight">Comments Library</h1>
                    <p className="text-zinc-400 mt-1 text-sm">Browse all aggregated comments grouped by repository</p>
                </header>

                {/* Loading spinner */}
                {isLoading && (
                    <div className={styles.loaderContainer}>
                        <Loader message="Loading your comments library…" detail="Grouping review comments by repository." noCard />
                    </div>
                )}

                {/* Error message */}
                {error && <Error message={error} />}

                {/* Comments list */}
                {!isLoading && !error && Object.entries(commentsData).map(([repoName, comments]) => (
                    comments.length > 0 && (
                        <div key={repoName} className={styles.repoCard}>
                            <h3 className={styles.repoTitle}>{repoName}</h3>
                            <ul className={styles.commentList}>
                                {comments.map((comment, i) => (
                                    <CommentCard key={comment?.githubCommentId ?? i} comment={comment} />
                                ))}
                            </ul>
                        </div>
                    )
                ))}
                {!isLoading && !error && (Object.keys(commentsData).length === 0 || Object.values(commentsData).every(c => c.length === 0)) && (
                    <div className="text-center py-20">
                        <p className="text-zinc-500 text-lg">No comments received yet. Great job! </p>
                    </div>
                )}
            </div>
        </main>
    );
}
