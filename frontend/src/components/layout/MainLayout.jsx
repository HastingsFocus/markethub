
import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";

const MainLayout = () => {
  return (
    <div className="flex min-h-screen flex-col bg-gray-50 text-gray-900">
      {/* Top Navigation */}
      <header className="sticky top-0 z-50 w-full shrink-0">
        <Navbar />
      </header>

      {/* Main Page Content */}
      <main className="w-full flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default MainLayout;
