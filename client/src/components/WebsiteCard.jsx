
import {
    Globe,
    Clock,
    Activity,
    RefreshCw,
    Trash2
} from 'lucide-react';

const WebsiteCard = ({ website, onDelete, onCheck, onSelect }) => {
    const status = website.status || 'PENDING';

    return (
        <div className="website-card" onClick={() => onSelect(website)}>
            <div className="website-card-top">
                <div className="website-info">
                    <div className="website-icon">
                        <Globe size={21} />
                    </div>

                    <div>
                        <h3>{website.name}</h3>
                        <a
                            href={website.url}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {website.url}
                        </a>
                    </div>
                </div>

                <span className={`status-badge ${status.toLowerCase()}`}>
                    <span className="status-dot"></span>
                    {status}
                </span>
            </div>

            <div className="website-metrics">
                <div>
                    <span>Uptime</span>
                    <strong>{website.uptime ?? 100}%</strong>
                </div>

                <div>
                    <span>Response time</span>
                    <strong>{website.responseTime ?? 0} ms</strong>
                </div>
            </div>

            <div className="website-card-footer">
                <span>
                    <Clock size={14} />
                    {website.lastChecked
                        ? new Date(website.lastChecked).toLocaleTimeString()
                        : 'Not checked yet'}
                </span>

                <div className="website-actions">
                    <button
                        title="Check now"
                        onClick={(e) => {
                            e.stopPropagation();
                            onCheck(website._id);
                        }}
                    >
                        <RefreshCw size={16} />
                    </button>

                    <button
                        title="Remove website"
                        className="delete-button"
                        onClick={(e) => {
                            e.stopPropagation();
                            onDelete(website._id);
                        }}
                    >
                        <Trash2 size={16} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default WebsiteCard;
