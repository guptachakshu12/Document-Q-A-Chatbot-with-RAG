
import { useState } from "react";
import {
  User,
  LogOut,
  ChevronDown
} from "lucide-react";

import { useNavigate } from "react-router-dom";

function Navbar({
  title = "KnowFlow AI",
  subtitle = "Intelligent Document Assistant"
}) {
  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);

  const handleLogout = () => {
    setProfileOpen(false);
    navigate("/login");
  };

  return (
    <header className="dashboard-header">
      <div>
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </div>

      <div className="dashboard-header-actions">
        <div className="navbar-profile">
          <button
            type="button"
            className="dashboard-avatar"
            onClick={() => setProfileOpen((previous) => !previous)}
            aria-expanded={profileOpen}
            aria-label="Open profile menu"
          >
            K
            <ChevronDown size={13} />
          </button>

          {profileOpen && (
            <div className="profile-dropdown">
              <div className="profile-dropdown-header">
                <div className="profile-dropdown-icon">
                  <User size={19} />
                </div>

                <div>
                  <strong>KnowFlow AI</strong>
                  <span>Account</span>
                </div>
              </div>

              <div className="profile-dropdown-divider" />

              <button
                type="button"
                className="profile-dropdown-logout"
                onClick={handleLogout}
              >
                <LogOut size={17} />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
