
import { useState, useEffect, useCallback } from 'react';
import { Plus, Activity, Globe } from 'lucide-react';
import AiDiagnosis from '../components/AiDiagnosis';

import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import StatsCard from '../components/StatsCard';
import WebsiteCard from '../components/WebsiteCard';
import AddWebsiteModal from '../components/AddWebsiteModal';
import ResponseChart from '../components/ResponseChart';

import {
    getWebsites,
    addWebsite,
    deleteWebsite,
    checkWebsite,
    getWebsiteHistory
} from '../services/api';

const Dashboard = () => {
    const [websites, setWebsites] = useState([]);
    const [selectedWebsite, setSelectedWebsite] = useState(null);
    const [history, setHistory] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Fetch all websites
    const fetchWebsites = useCallback(async () => {
        try {
            const response = await getWebsites();
            setWebsites(response.data);
            setError('');
        } catch (err) {
            setError('Unable to connect to the backend.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, []);

    // Load websites when dashboard opens
    useEffect(() => {
        fetchWebsites();

        const interval = setInterval(fetchWebsites, 15000);

        return () => clearInterval(interval);
    }, [fetchWebsites]);

    // Fetch selected website history
    useEffect(() => {
        if (!selectedWebsite) {
            setHistory([]);
            return;
        }

        let active = true;

        const fetchHistory = async () => {
            try {
                const response = await getWebsiteHistory(selectedWebsite._id);

                if (active) {
                    setHistory(response.data);
                }
            } catch (err) {
                console.error('History fetch failed:', err);
            }
        };

        fetchHistory();

        const interval = setInterval(fetchHistory, 15000);

        return () => {
            active = false;
            clearInterval(interval);
        };
    }, [selectedWebsite]);

    // Add website
    const handleAddWebsite = async (data) => {
        await addWebsite(data);
        await fetchWebsites();
    };

    // Delete website
    const handleDeleteWebsite = async (id) => {
        const confirmed = window.confirm(
            'Are you sure you want to remove this website?'
        );

        if (!confirmed) return;

        try {
            await deleteWebsite(id);

            if (selectedWebsite?._id === id) {
                setSelectedWebsite(null);
                setHistory([]);
            }

            await fetchWebsites();
        } catch (err) {
            alert(err.response?.data?.message || 'Unable to delete website');
        }
    };

    // Manually check website
    const handleManualCheck = async (id) => {
        try {
            await checkWebsite(id);
            await fetchWebsites();
        } catch (err) {
            alert(err.response?.data?.message || 'Website check failed');
        }
    };

    // Calculate statistics
    const total = websites.length;
    const up = websites.filter(w => w.status === 'UP').length;
    const slow = websites.filter(w => w.status === 'SLOW').length;
    const down = websites.filter(w => w.status === 'DOWN').length;

    const averageUptime = total > 0
        ? (
            websites.reduce((sum, w) => sum + (w.uptime ?? 100), 0) / total
        ).toFixed(2)
        : '100.00';

    return (
        <div className="app-layout">
            <Sidebar />

            <main className="main-content">
                <Navbar />

                <div className="dashboard-content" id="dashboard">

                    <div className="welcome-section">
                        <div>
                            <h2>Your websites at a glance</h2>
                            <p>Monitor your website health and performance.</p>
                        </div>

                        <button
                            className="primary-btn"
                            onClick={() => setIsModalOpen(true)}
                        >
                            <Plus size={18} />
                            Add Website
                        </button>
                    </div>

                    {error && (
                        <div className="error-banner">{error}</div>
                    )}

                    {/* Statistics */}
                    <div className="stats-grid">
                        <StatsCard
                            title="Total Websites"
                            value={total}
                            type="total"
                        />

                        <StatsCard
                            title="Websites UP"
                            value={up}
                            type="up"
                        />

                        <StatsCard
                            title="Websites SLOW"
                            value={slow}
                            type="slow"
                        />

                        <StatsCard
                            title="Websites DOWN"
                            value={down}
                            type="down"
                        />
                    </div>

                    {/* Uptime summary */}
                    <div className="uptime-summary">
                        <div className="summary-icon">
                            <Activity size={21} />
                        </div>
                        <div>
                            <span>Average uptime across websites</span>
                            <strong>{averageUptime}%</strong>
                        </div>
                        <span className="summary-note">
                            Based on latest 100 checks per website
                        </span>
                    </div>

                    {/* Website list */}
                    <section className="websites-section" id="websites">
                        <div className="section-heading">
                            <div>
                                <h2>Monitored Websites</h2>
                                <p>Manage and monitor your websites.</p>
                            </div>

                            <span className="website-count">
                                {total} websites
                            </span>
                        </div>

                        {loading ? (
                            <div className="empty-state">
                                Loading websites...
                            </div>
                        ) : websites.length === 0 ? (
                            <div className="empty-state">
                                <Globe size={35} />
                                <h3>No websites yet</h3>
                                <p>Add your first website to start monitoring.</p>
                                <button
                                    className="primary-btn"
                                    onClick={() => setIsModalOpen(true)}
                                >
                                    <Plus size={17} />
                                    Add your first website
                                </button>
                            </div>
                        ) : (
                            <div className="website-grid">
                                {websites.map(website => (
                                    <WebsiteCard
                                        key={website._id}
                                        website={website}
                                        onDelete={handleDeleteWebsite}
                                        onCheck={handleManualCheck}
                                        onSelect={setSelectedWebsite}
                                    />
                                ))}
                            </div>
                        )}
                    </section>

                    {/* Response chart */}
                    <section className="chart-section">
                        <div className="section-heading">
                            <div>
                                <h2>Performance Analytics</h2>
                                <p>Track response time over time.</p>
                            </div>
                        </div>

                        {selectedWebsite ? (
    <>
        <div className="selected-site">
            <span>Showing performance for:</span>
            <strong>{selectedWebsite.name}</strong>

            <button onClick={() => setSelectedWebsite(null)}>
                Clear selection
            </button>
        </div>

        <ResponseChart data={history} />

        <AiDiagnosis websiteId={selectedWebsite._id} />
    </>
) : (
    <div className="empty-chart">
        Select a website above to view its performance and AI diagnosis.
    </div>
)}
                    </section>

                    {/* Recent activity */}
                    <section className="activity-section" id="activity">
                        <div className="section-heading">
                            <div>
                                <h2>Recent Activity</h2>
                                <p>Latest website monitoring results.</p>
                            </div>
                        </div>

                        <div className="activity-list">
                            {websites
                                .filter(w => w.lastChecked)
                                .sort((a, b) =>
                                    new Date(b.lastChecked) - new Date(a.lastChecked)
                                )
                                .slice(0, 5)
                                .map(website => (
                                    <div className="activity-item" key={website._id}>
                                        <span className={`activity-dot ${website.status.toLowerCase()}`}></span>
                                        <div>
                                            <strong>{website.name}</strong>
                                            <span>
                                                {website.status} · {website.responseTime} ms
                                            </span>
                                        </div>
                                        <time>
                                            {new Date(website.lastChecked).toLocaleTimeString()}
                                        </time>
                                    </div>
                                ))}

                            {websites.every(w => !w.lastChecked) && (
                                <p className="empty-activity">
                                    No monitoring activity yet.
                                </p>
                            )}
                        </div>
                    </section>

                </div>
            </main>

            <AddWebsiteModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onAdd={handleAddWebsite}
            />
        </div>
    );
};

export default Dashboard;
