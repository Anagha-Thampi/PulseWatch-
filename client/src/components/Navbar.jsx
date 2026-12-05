
import { Bell, Search } from 'lucide-react';

const Navbar = () => {
    return (
        <header className="navbar">
            <div>
                <p className="breadcrumb">Monitoring / Dashboard</p>
                <h1>Dashboard Overview</h1>
            </div>

            <div className="navbar-right">
                <div className="search-box">
                    <Search size={17} />
                    <input placeholder="Search websites..." />
                </div>

                <button className="icon-button" aria-label="Notifications">
                    <Bell size={19} />
                </button>

                <div className="avatar">PW</div>
            </div>
        </header>
    );
};

export default Navbar;
