import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  LogOut,
  Menu,
  User,
  Users,
  X,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { useAuth } from "../../context/AuthContext";
import UserAvatar from "../common/UserAvatar";

const navItems = [
  { label: "Dịch vụ", hash: "services" },
  { label: "Bác sĩ", hash: "doctors" },
  { label: "Về chúng tôi", hash: "about" },
  { label: "Liên hệ", hash: "contact" },
];

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const getDashboardLink = () => {
    if (!user) return "/login";
    switch (user.role) {
      case "admin":
        return "/admin/dashboard";
      case "doctor":
        return "/doctor/dashboard";
      default:
        return "/patient/dashboard";
    }
  };

  const handleHashLink = (hash) => {
    setMobileMenuOpen(false);

    if (location.pathname === "/") {
      const el = document.getElementById(hash);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    navigate(`/#${hash}`);
  };

  const handleBrandClick = () => {
    setMobileMenuOpen(false);
    if (location.pathname === "/") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    navigate("/");
  };

  const handleLogout = () => {
    setMobileMenuOpen(false);
    logout();
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-100 bg-white">
      <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={handleBrandClick}
          className="group flex min-w-0 items-center gap-2 transition-all duration-300 hover:-translate-y-0.5 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 motion-reduce:transform-none motion-reduce:transition-none"
          aria-label="Về đầu trang"
        >
          <div className="rounded-lg bg-primary p-2 text-white transition-transform duration-300 group-hover:scale-110 motion-reduce:transform-none">
            <Users className="h-6 w-6 transition-transform duration-300 group-hover:rotate-3 motion-reduce:transform-none" />
          </div>
          <span className="truncate text-2xl font-bold tracking-tight text-slate-800">
            DentaCare
          </span>
        </button>

        <div className="hidden space-x-8 text-sm font-medium text-slate-500 md:flex">
          {navItems.map((item) => (
            <button
              key={item.hash}
              type="button"
              onClick={() => handleHashLink(item.hash)}
              className="relative py-2 transition-colors duration-300 after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:origin-left after:scale-x-0 after:rounded-full after:bg-primary after:transition-transform after:duration-300 hover:text-primary hover:after:scale-x-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 motion-reduce:transition-none motion-reduce:after:transition-none"
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="hidden items-center space-x-4 md:flex">
          {user ? (
            <div className="group relative">
              <Button
                variant="ghost"
                className="flex max-w-52 items-center gap-2 px-2 text-slate-700 transition-all duration-300 hover:-translate-y-0.5 hover:text-primary hover:shadow-sm focus-visible:ring-primary motion-reduce:transform-none motion-reduce:transition-none"
              >
                <UserAvatar
                  avatar={user.avatar}
                  name={user.fullName}
                  email={user.email}
                  cacheKey={user.updatedAt}
                  size="xs"
                  className="ring-0"
                />
                <span className="truncate">{user.fullName}</span>
              </Button>
              <div className="invisible absolute right-0 top-full z-50 mt-2 w-56 rounded-xl border border-slate-100 bg-white opacity-0 shadow-xl transition-all duration-200 group-hover:visible group-hover:opacity-100">
                <div className="py-1">
                  <Link
                    to={getDashboardLink()}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 transition-all duration-300 hover:translate-x-1 hover:bg-slate-50 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 motion-reduce:transform-none motion-reduce:transition-none"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard
                  </Link>
                  <Link
                    to={`${getDashboardLink().replace("/dashboard", "")}/profile`}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 transition-all duration-300 hover:translate-x-1 hover:bg-slate-50 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 motion-reduce:transform-none motion-reduce:transition-none"
                  >
                    <User className="h-4 w-4" />
                    Hồ sơ
                  </Link>
                  <hr className="my-1 border-slate-100" />
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 px-4 py-2 text-sm text-destructive transition-all duration-300 hover:translate-x-1 hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive focus-visible:ring-offset-2 motion-reduce:transform-none motion-reduce:transition-none"
                  >
                    <LogOut className="h-4 w-4" />
                    Đăng xuất
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className="relative py-2 text-sm font-semibold text-slate-700 transition-colors duration-300 after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:origin-left after:scale-x-0 after:rounded-full after:bg-primary after:transition-transform after:duration-300 hover:text-primary hover:after:scale-x-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 motion-reduce:transition-none motion-reduce:after:transition-none"
              >
                Đăng nhập
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-primary/15 transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.02] hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 motion-reduce:transform-none motion-reduce:transition-none"
              >
                Đăng ký
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="rounded-md p-2 text-slate-700 transition-all duration-300 hover:-translate-y-0.5 hover:bg-slate-100 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 md:hidden motion-reduce:transform-none motion-reduce:transition-none"
          onClick={() => setMobileMenuOpen((open) => !open)}
          aria-label="Mở menu"
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {mobileMenuOpen && (
        <div className="border-t border-slate-100 bg-white shadow-lg md:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-3">
            {navItems.map((item) => (
              <button
                key={item.hash}
                type="button"
                onClick={() => handleHashLink(item.hash)}
                className="flex min-h-10 w-full items-center rounded-md px-3 py-2 text-left text-sm font-medium text-slate-600 transition-all duration-300 hover:translate-x-1 hover:bg-slate-50 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 motion-reduce:transform-none motion-reduce:transition-none"
              >
                {item.label}
              </button>
            ))}
            <div className="mt-2 flex flex-col gap-2 border-t border-slate-100 pt-3">
              {user ? (
                <>
                  <Button variant="outline" asChild>
                    <Link to={getDashboardLink()} onClick={() => setMobileMenuOpen(false)}>
                      Dashboard
                    </Link>
                  </Button>
                  <Button variant="destructive" onClick={handleLogout}>
                    Đăng xuất
                  </Button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex justify-center rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary hover:text-primary hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 motion-reduce:transform-none motion-reduce:transition-none"
                  >
                    Đăng nhập
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex justify-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 motion-reduce:transform-none motion-reduce:transition-none"
                  >
                    Đăng ký
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Navbar;
