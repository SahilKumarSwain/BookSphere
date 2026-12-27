import {
  Search,
  Bell,
  UserCircle,
  ChevronDown,
  LogOut
} from "lucide-react";

function Header({ user, onLogout }) {
  return (
    <header className="header">

      <div className="header-title">
        <h2>Dashboard Overview</h2>
        <p>
          Welcome back, {user?.name || "User"}! Here's what's happening today.
        </p>
      </div>

      <div className="header-actions">

        <div className="search-box">
          <Search size={19} />
          <input
            type="text"
            placeholder="Search books, members..."
          />
        </div>

        <button className="notification-btn">
          <Bell size={21} />
          <span className="notification-dot"></span>
        </button>

        <div className="admin-profile">
          <UserCircle size={38} />

          <div className="admin-info">
            <strong>{user?.name || "User"}</strong>
            <small>{user?.role || "Member"}</small>
          </div>

          <ChevronDown size={17} />

          <button
            className="logout-btn"
            onClick={onLogout}
            title="Logout"
          >
            <LogOut size={17} />
            Logout
          </button>

        </div>

      </div>

    </header>
  );
}

export default Header;