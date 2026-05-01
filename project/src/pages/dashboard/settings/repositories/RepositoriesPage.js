import styles from './RepositoriesPage.module.css';
import SettingsNavbar from '../../../../components/navigation/SettingsNavbar';
import Navbar from '../../../../components/navigation/Navbar';
import Loader from '../../../../components/loader/Loader';
import Error from "../../../../components/error/Error";
import {Title, Text, Badge, TextInput, Select, SelectItem} from '@tremor/react';
import {useEffect, useState} from 'react';
import {useNavigate} from 'react-router-dom';

export default function RepositoriesPage() {
    const [error, setError] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [repositories, setRepositories] = useState([]);
    const [selectedRepos, setSelectedRepos] = useState(new Set());
    const [typeFilter, setTypeFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const navigate = useNavigate();

    const fetchRepos = async () => {
        setIsLoading(true);
        setError(null);
        setRepositories([]);
        const session_token = localStorage.getItem("session_token");
        if (!session_token) {
            setError("No session token found. Please log in again.");
            setIsLoading(false);
            return;
        }
        try {
            const response = await fetch('/api/sync/get-repositories', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ SessionToken: session_token })
            });
            
            if (!response.ok) {
                setError("Failed to fetch repositories. Please try again later.");
                return;
            }

            const data = await response.json();
            
            if (!Array.isArray(data)) {
                setError("Received invalid data from server.");
                return;
            }

            if (data.length === 0) {
                setError("No repositories found. Create some repositories on GitHub and come back later.");
                return;
            }
            
            setRepositories(data.map(repo => ({
                id: repo.Id || repo.id,
                name: repo.Name || repo.name || "Unnamed Repository",
                type: (repo.Type || repo.type || "unknown").toLowerCase(),
                status: (repo.Status || repo.status || "unknown").toLowerCase(),
                selected: repo.Selected ?? repo.selected ?? true
            })));
        }
        catch (err) {
            setError("Network error. Please check your connection and try again.");
        }
        finally {
            setIsLoading(false);
        }
    }

    useEffect(() => {
        fetchRepos();
    }, []);

    const toggleRepo = (repoId) => {
        const newSelected = new Set(selectedRepos);
        if (newSelected.has(repoId)) {
            newSelected.delete(repoId);
        } else {
            newSelected.add(repoId);
        }
        setSelectedRepos(newSelected);
    };

    const handleSync = async (e) => {
        // sync selected repositories with backend
        e.preventDefault();
        if (isSaving) return;
        const session_token = localStorage.getItem("session_token");
        if (!session_token) {
            setError("No session token found. Please log in again.");
            return;
        }

        setIsSaving(true);
        setError(null);
        try {
            // Send excluded repos (the ones that are NOT in selectedRepos set)
            const excludedData = repositories
                .filter(r => !selectedRepos.has(r.id))
                .map(r => ({
                    Id: r.id,
                    Type: r.type,
                    Status: r.status
                }));

            const response = await fetch('/api/sync/update-repositories', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    SessionToken: session_token,
                    Repositories: excludedData
                })
            });
            
            if (!response.ok) {
                const data = await response.json();
                setError(data.message || data.Message || "Failed to sync repositories. Please try again later.");
                return;
            }

            const updatedRepos = await response.json();
            
            // Update local state with latest from server
            setRepositories(updatedRepos.map(repo => ({
                id: repo.Id || repo.id,
                name: repo.Name || repo.name,
                type: (repo.Type || repo.type).toLowerCase(),
                status: (repo.Status || repo.status).toLowerCase(),
                selected: repo.Selected ?? repo.selected
            })));

            // Reset selection set to the new "selected" ones
            const newSelected = new Set(updatedRepos.filter(r => r.Selected || r.selected).map(r => r.Id || r.id));
            setSelectedRepos(newSelected);
        }
        catch (err) {
            setError("Failed to sync repositories. Please try again later.");
        }
        finally {
            setIsSaving(false);
        }
    };

    const filteredRepos = repositories.filter(repo => {
        const matchesSearch = (repo.name || "").toLowerCase().includes((searchQuery || "").toLowerCase());
        const matchesType = typeFilter === 'all' || repo.type === typeFilter;
        const matchesStatus = statusFilter === 'all' || repo.status === statusFilter;
        return matchesSearch && matchesType && matchesStatus;
    });

    // Initialize selection set when repositories are loaded
    useEffect(() => {
        if (repositories.length > 0 && selectedRepos.size === 0) {
            const initialSelected = new Set(repositories.filter(r => r.selected).map(r => r.id));
            setSelectedRepos(initialSelected);
        }
    }, [repositories]);

    return (
        <main className={styles.page}>
            <Navbar />

            <div className={styles.header}>
                <div className="w-full max-w-6xl mx-auto">
                    <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 gap-2">
                        <div>
                            <Title className="text-2xl font-bold text-white tracking-tight"> Settings </Title>
                            <Text className="text-zinc-500 mt-1 text-sm">
                                Manage your account, token, repositories and preferences
                            </Text>
                        </div>
                    </div>
                </div>
            </div>

            <div className={styles.container}>
                <SettingsNavbar />

                <section className={styles.mainContent}>
                    <div className={styles.contentHeader}>
                        <h3>Tracked repositories</h3>
                        <p> Select repositories to sync or keep all repositories synced </p>
                    </div>

                    <div className={styles.filterBar}>
                        <div className="flex-grow">
                            <TextInput 
                                placeholder="Search repositories..." 
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <div className="flex flex-col sm:flex-row gap-2">
                            <Select value={typeFilter} onValueChange={setTypeFilter} placeholder="Type">
                                <SelectItem value="all">All Types</SelectItem>
                                <SelectItem value="public">Public</SelectItem>
                                <SelectItem value="private">Private</SelectItem>
                            </Select>
                            <Select value={statusFilter} onValueChange={setStatusFilter} placeholder="Status">
                                <SelectItem value="all">All Status</SelectItem>
                                <SelectItem value="active">Active</SelectItem>
                                <SelectItem value="disabled">Disabled</SelectItem>
                                <SelectItem value="archived">Archived</SelectItem>
                            </Select>
                        </div>
                    </div>

                    {isLoading ? (
                        <Loader message="Loading repositories..." />
                    ) : error || repositories.length === 0 ? (
                        <div className="py-20 text-center bg-[#1f1f1f] border border-[#333] rounded-xl">
                            <Text className="text-zinc-500">{error || "No repositories found. Create some repositories on GitHub and come back later."}</Text>
                        </div>
                    ) : (
                        <>
                            <div className={styles.repoList}>
                                {filteredRepos.map((repo, idx) => (
                                    <div 
                                        key={repo.id || idx} 
                                        className={`${styles.repoItem} ${selectedRepos.has(repo.id) ? styles.selected : ''}`}
                                        onClick={() => toggleRepo(repo.id)}
                                    >
                                        <div className="flex items-center gap-4">
                                            <input 
                                                type="checkbox" 
                                                className={styles.checkbox}
                                                checked={selectedRepos.has(repo.id)}
                                                readOnly
                                            />
                                            <div className="flex flex-col">
                                                <span className={styles.repoName}>{repo.name}</span>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Badge 
                                                color={repo.selected ? 'emerald' : 'rose'} 
                                                size="xs" 
                                                className="rounded-full"
                                            >
                                                {repo.selected ? 'Tracked' : 'Not Tracked'}
                                            </Badge>
                                            <Badge color={repo.type === 'public' ? 'blue' : 'gray'} size="xs" className="rounded-full">
                                                {repo.type}
                                            </Badge>
                                            <Badge 
                                                color={repo.status === 'active' ? 'emerald' : repo.status === 'archived' ? 'amber' : repo.status === 'disabled' ? 'red' : 'gray'} 
                                                size="xs" 
                                                className="rounded-full"
                                            >
                                                {repo.status}
                                            </Badge>
                                        </div>
                                    </div>
                                ))}
                                {filteredRepos.length === 0 && (
                                    <div className="py-10 text-center">
                                        <Text className="text-zinc-500">No repositories matching your filters.</Text>
                                    </div>
                                )}
                            </div>

                            {isSaving && (
                                <div className={styles.actionNotice}>
                                    <Loader
                                        variant="inline"
                                        message="Saving your tracked repositories…"
                                        detail="Updating your dashboard to reflect your selection."
                                    />
                                </div>
                            )}

                            <div className={styles.buttonGroup}>
                                <button
                                    className={styles.primaryBtn}
                                    onClick={handleSync}
                                    disabled={selectedRepos.size === 0 || isSaving}
                                >
                                    {isSaving ? "Saving…" : `Sync ${selectedRepos.size > 0 ? `(${selectedRepos.size})` : ''} now`}
                                </button>
                            </div>
                        </>
                    )}
                </section>
            </div>
        </main>
    );
}
