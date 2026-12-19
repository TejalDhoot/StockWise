
import { NavLink, Outlet } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  Tags,
  ArrowLeftRight,
  Boxes
} from "lucide-react";

const MainLayout = () => {
  const menuItems = [
    {
      name: "Dashboard",
      path: "/",
      icon: LayoutDashboard
    },
    {
      name: "Products",
      path: "/products",
      icon: Package
    },
    {
      name: "Categories",
      path: "/categories",
      icon: Tags
    },
    {
      name: "Transactions",
      path: "/transactions",
      icon: ArrowLeftRight
    }
  ];

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">
          <Boxes size={28} />
          <h2>StockWise</h2>
        </div>

        <p className="menu-label">MAIN MENU</p>

        <nav>
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                className={({ isActive }) =>
                  isActive ? "nav-link active" : "nav-link"
                }
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          Inventory Management System
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <h3>Inventory Management</h3>
          <span className="admin-label">Admin</span>
        </header>

        <section className="page-content">
          <Outlet />
        </section>
      </main>
    </div>
  );
};

export default MainLayout;
