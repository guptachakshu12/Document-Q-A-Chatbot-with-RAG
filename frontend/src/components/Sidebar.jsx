
import {
  LayoutDashboard,
  FileText,
  MessageSquare,
  Settings,
  LogOut,
  Brain
} from "lucide-react";

import { Link, useLocation } from "react-router-dom";

function Sidebar() {
  const location = useLocation();

  const menuItems = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: LayoutDashboard
    },
    {
      name: "Documents",
      path: "/documents",
      icon: FileText
    },
    {
      name: "AI Chat",
      path: "/chat",
      icon: MessageSquare
    }
  ];

  return (
    <aside className="sidebar">

      <div className="sidebar-logo">
        <div className="logo-icon">
          <Brain size={24} />
        </div>
        <h2>KnowFlow <span>AI</span></h2>
      </div>

      <div className="sidebar-menu">
        <p className="sidebar-label">WORKSPACE</p>

        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`sidebar-link ${
                location.pathname === item.path ? "active" : ""
              }`}
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </div>

      <div className="sidebar-bottom">
        <Link to="/settings" className="sidebar-link">
          <Settings size={19} />
          <span>Settings</span>
        </Link>

        <Link to="/login" className="sidebar-link">
          <LogOut size={19} />
          <span>Logout</span>
        </Link>

        <div className="sidebar-footer">
          <span>KnowFlow AI</span>
          <small>Intelligent Document Assistant</small>
        </div>
      </div>

    </aside>
  );
}

export default Sidebar;
