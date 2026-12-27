
import {
  LayoutDashboard,
  BookOpen,
  Users,
  BookCheck,
  BookUp,
  Clock,
  BarChart3,
  Settings,
  Library,
  ClipboardList,
  ShoppingCart
} from "lucide-react";

const menuByRole = {
  admin: [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Manage Books", icon: BookOpen },
    { name: "Manage Members", icon: Users },
    { name: "Issue Books", icon: BookCheck },
    { name: "Return Books", icon: BookUp },
    { name: "Manage Requests", icon: ClipboardList },
    { name: "Manage Book Suggestions", icon: ShoppingCart },
    { name: "Overdue Books", icon: Clock },
    { name: "Reports", icon: BarChart3 },
    { name: "Settings", icon: Settings }
  ],

  librarian: [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Manage Books", icon: BookOpen },
    { name: "Manage Members", icon: Users },
    { name: "Issue Books", icon: BookCheck },
    { name: "Return Books", icon: BookUp },
    { name: "Manage Requests", icon: ClipboardList },
    { name: "Manage Book Suggestions", icon: ShoppingCart },
    { name: "Overdue Books", icon: Clock }
  ],

  student: [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Browse Books", icon: BookOpen },
    { name: "My Requests", icon: ClipboardList },
    { name: "My Books", icon: BookCheck },
    { name: "My Fines", icon: Clock },
    { name: "My Profile", icon: Users }
  ]
};

function Sidebar({ activePage, onNavigate, user }) {
  const role = (user?.role || "student").toLowerCase();
  const menuItems = menuByRole[role] || menuByRole.student;

  return (
    <aside className="sidebar">
      <div className="brand">
        <Library size={30} />
        <h2>BookSphere</h2>
      </div>

      <p className="menu-label">MAIN MENU</p>

      <nav className="sidebar-nav">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <a
              href={`#${item.name.toLowerCase().replaceAll(" ", "-")}`}
              key={item.name}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(item.name);
              }}
              className={
                activePage === item.name
                  ? "menu-item active"
                  : "menu-item"
              }
            >
              <Icon size={20} />
              <span>{item.name}</span>
            </a>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <p>BookSphere Library</p>
        <small>Management System v1.0</small>
      </div>
    </aside>
  );
}

export default Sidebar;
