
import {
    Globe,
    CheckCircle2,
    AlertTriangle,
    XCircle
} from 'lucide-react';

const icons = {
    total: Globe,
    up: CheckCircle2,
    slow: AlertTriangle,
    down: XCircle
};

const StatsCard = ({ title, value, type }) => {
    const Icon = icons[type];

    return (
        <div className={`stats-card ${type}`}>
            <div className="stats-top">
                <span>{title}</span>
                <div className="stats-icon">
                    <Icon size={20} />
                </div>
            </div>

            <h2>{value}</h2>
            <p>
                {type === 'total'
                    ? 'Total websites monitored'
                    : 'Currently monitored'}
            </p>
        </div>
    );
};

export default StatsCard;
