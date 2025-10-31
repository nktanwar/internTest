import { Outlet } from "react-router-dom";
import SidebarMenu from "./SidebarMenu";
import Header from "./Header";

const Layout = () => (
  <div className="flex h-screen bg-gray-50">
    <SidebarMenu />
    <div className="flex-1 flex flex-col">
      <Header />
      <main className="flex-1 overflow-y-auto p-6">
        <Outlet />
      </main>
    </div>
  </div>
);

export default Layout;
