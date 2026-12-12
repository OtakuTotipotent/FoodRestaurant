import { useState } from "react";
import { Outlet } from "react-router-dom";
import { useSelector } from "react-redux";

import Sidebar from "../admin/Sidebar";
import Topbar from "../admin/Topbar";

const AdminLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const { fullname, username } = useSelector((state) => state.user);

  return (
    <div className="min-h-screen w-full min-w-0 overflow-x-clip bg-gray-50 dark:bg-gray-950">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      <div className="min-h-screen min-w-0 w-full lg:pl-64">
        <Topbar
          fullname={fullname}
          username={username}
          onMenuClick={() => setIsSidebarOpen(true)}
        />

        <main className="mx-auto w-full min-w-0 max-w-7xl px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
