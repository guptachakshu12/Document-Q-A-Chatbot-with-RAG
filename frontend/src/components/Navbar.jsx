
import { Search, Bell } from "lucide-react";

function Navbar({ title = "KnowFlow AI", subtitle = "Intelligent Document Assistant" }) {
  return (
    <header className="dashboard-header">

      <div>
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </div>

      <div className="dashboard-header-actions">

        <button className="header-search">
          <Search size={17} />
          Search documents
        </button>

        <button className="navbar-notification">
          <Bell size={19} />
        </button>

        <div className="dashboard-avatar">K</div>

      </div>

    </header>
  );
}

export default Navbar;
