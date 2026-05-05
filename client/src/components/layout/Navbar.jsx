import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  LogOut,
  Menu,
  User,
  Users,
  X,
  Stethoscope,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { useAuth } from "../../context/AuthContext";
import UserAvatar from "../common/UserAvatar";

const navItems = [
  { label: "Dịch vụ",      hash: "services" },
  { label: "Bác sĩ",       hash: "doctors"  },
  { label: "Về chúng tôi", hash: "about"    },
  { label: "Liên hệ",      hash: "contact"  },
];

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  /* Backdrop-blur khi scroll > 60px */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Đóng menu khi resize sang desktop */
  useEffect(() => {
    const onResize = () => { if (window.innerWidth >= 768) setMobileMenuOpen(false); };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const getDashboardLink = () => {
    if (!user) return "/login";
    switch (user.role) {
      case "admin":  return "/admin/dashboard";
      case "doctor": return "/doctor/dashboard";
      default:       return "/patient/dashboard";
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
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? "navbar-scrolled"
          : "border-b border-transparent bg-white"
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">

        {/* ── Logo ── */}
        <button
          type="button"
          onClick={handleBrandClick}
          className="group flex items-center gap-2.5 focus-visible:outline-none"
          aria-label="Về đầu trang"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white transition-transform duration-200 group-hover:scale-105">
            <Stethoscope className="h-4 w-4" />
          </div>
          <span className="text-lg font-bold tracking-tight text-foreground">
            Denta<span className="text-primary">Care</span>
          </span>
        </button>

        {/* ── Desktop Nav Links ── */}
        <div className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => (
            <button
              key={item.hash}
              type="button"
              onClick={() => handleHashLink(item.hash)}
              className="relative rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground
                         transition-colors duration-150 hover:bg-muted/60 hover:text-foreground
                         focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* ── Desktop CTA ── */}
        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <div className="group relative">
              <button
                type="button"
                className="flex max-w-48 items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium
                           text-foreground transition-colors hover:bg-muted/60 focus-visible:outline-none"
              >
                <UserAvatar
                  avatar={user.avatar}
                  name={user.fullName}
                  email={user.email}
                  cacheKey={user.updatedAt}
                  size="xs"
                  className="ring-0"
                />
                <span className="max-w-32 truncate">{user.fullName}</span>
              </button>
              {/* Dropdown */}
              <div className="invisible absolute right-0 top-full z-50 mt-1 w-52 rounded-xl border border-border bg-white opacity-0 shadow-lg transition-all duration-200 group-hover:visible group-hover:opacity-100">
                <div className="p-1">
                  <Link
                    to={getDashboardLink()}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground transition-colors hover:bg-muted/60"
                  >
                    <LayoutDashboard className="h-4 w-4 text-primary" />
                    Dashboard
                  </Link>
                  <Link
                    to={`${getDashboardLink().replace("/dashboard", "")}/profile`}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground transition-colors hover:bg-muted/60"
                  >
                    <User className="h-4 w-4 text-primary" />
                    Hồ sơ
                  </Link>
                  <div className="my-1 border-t border-border" />
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-destructive transition-colors hover:bg-destructive/8"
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
                className="rounded-lg px-4 py-2 text-sm font-semibold text-foreground
                           transition-colors hover:bg-muted/60 focus-visible:outline-none"
              >
                Đăng nhập
              </Link>
              <Link
                to="/register"
                className="btn-primary text-sm"
              >
                Đặt lịch ngay
              </Link>
            </>
          )}
        </div>

        {/* ── Mobile hamburger ── */}
        <button
          type="button"
          className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted/60 md:hidden
                     focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
          onClick={() => setMobileMenuOpen((v) => !v)}
          aria-label="Mở menu"
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {/* ── Mobile Menu ── */}
      {mobileMenuOpen && (
        <div className="border-t border-border bg-white shadow-md md:hidden">
          <div className="mx-auto flex max-w-6xl flex-col gap-0.5 px-4 py-3">
            {navItems.map((item) => (
              <button
                key={item.hash}
                type="button"
                onClick={() => handleHashLink(item.hash)}
                className="flex min-h-10 w-full items-center rounded-lg px-3 py-2 text-left text-sm
                           font-medium text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
              >
                {item.label}
              </button>
            ))}
            <div className="mt-2 flex flex-col gap-2 border-t border-border pt-3">
              {user ? (
                <>
                  <Link
                    to={getDashboardLink()}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center gap-2 rounded-lg border border-border px-4 py-2.5
                               text-sm font-semibold transition-colors hover:bg-muted/60"
                  >
                    <LayoutDashboard className="h-4 w-4 text-primary" />
                    Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="rounded-lg border border-destructive/30 px-4 py-2.5 text-sm font-semibold
                               text-destructive transition-colors hover:bg-destructive/8"
                  >
                    Đăng xuất
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex justify-center rounded-lg border border-border px-4 py-2.5 text-sm
                               font-semibold text-foreground transition-colors hover:bg-muted/60"
                  >
                    Đăng nhập
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="btn-primary justify-center"
                  >
                    Đặt lịch ngay
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
