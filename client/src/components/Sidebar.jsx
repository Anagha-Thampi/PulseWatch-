
import {
    Activity,
    LayoutDashboard,
    Globe,
    Settings,
    ShieldCheck
} from 'lucide-react';

const Sidebar = () => {
    return (
        <aside className="sidebar">
            <div className="brand">
                <div className="brand-icon">
                    <Activity size={23} />
                </div>
                <div>
                    <h2>PulseWatch</h2>
                    <span>Website Monitoring</span>
                </div>
            </div>

            <div className="nav-label">MENU</div>

            <nav className="sidebar-nav">
                <a href="#dashboard" className="nav-item active">
                    <LayoutDashboard size={19} />
                    Dashboard
                </a>

                <a href="#websites" className="nav-item">
                    <Globe size={19} />
                    Websites
                </a>

                <a href="#activity" className="nav-item">
                    <Activity size={19} />
                    Activity
                </a>
            </nav>

            <div className="sidebar-bottom">
                <div className="system-status">
                    <ShieldCheck size={20} />
                    <div>
                        <strong>Monitoring Active</strong>
                        <span>Checks every 60 seconds</span>
                    </div>
                </div>

                <a href="#settings" className="nav-item">
                    <Settings size={19} />
                    Settings
                </a>
            </div>
        </aside>
    );
};

export default Sidebar;
