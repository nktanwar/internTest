import { Link, useLocation } from "react-router-dom";

const menuItems = [
  { name: "Dashboard", path: "/" },
  { name: "BOM", path: "/bom" },
  { name: "Production Orders", path: "/production-orders" },
  { name: "Inventory", path: "/inventory" },
  { name: "Procurement", path: "/procurement" },
];

export default function SidebarMenu() {
  const location = useLocation();

  return (
    <aside className="w-64 bg-white shadow-md p-4">
      <h2 className="text-2xl font-semibold text-blue-600 mb-6">
        🏭 MRP System
      </h2>
      <nav className="space-y-2">
        {menuItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`block px-4 py-2 rounded-lg transition ${
              location.pathname === item.path
                ? "bg-blue-500 text-white"
                : "text-gray-700 hover:bg-blue-100"
            }`}
          >
            {item.name}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
