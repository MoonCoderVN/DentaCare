// client/src/components/layout/Sidebar.jsx
import { NavLink, Link, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard,
  Calendar,
  CalendarDays,
  ClipboardList,
  User,
  MessageSquare,
  LogOut,
  Users,
  UserCog,
  Settings,
  FileText,
  BookOpen,
  BarChart,
  Stethoscope,
  Menu,
  X,
  Clock,
  History,
  ChevronUp,
} from "lucide-react";
import { useState, useEffect } from "react";
import axiosInstance from "@/services/axiosInstance";
import { ToothIcon } from "@/components/Dentacarelogo";
import { useRealtimeRefresh } from "@/hooks/useRealtimeEvent";
import UserAvatar from "@/components/common/UserAvatar";
import { isAppointmentOverdue } from "@/utils/appointmentStatus";

// ── Nav item definitions ──────────────────────────────────────────
const patientNavItems = [
  { title: "Dashboard",       href: "/patient/dashboard",    icon: LayoutDashboard },
  { title: "Đặt lịch hẹn",   href: "/patient/book",         icon: Calendar },
  { title: "Lịch hẹn",        href: "/patient/appointments", icon: ClipboardList },
  { title: "Lịch sử khám",    href: "/patient/history",      icon: History },
  { title: "Tư vấn AI",       href: "/patient/chat",         icon: MessageSquare },
];

const doctorNavItems = [
  { title: "Dashboard",       href: "/doctor/dashboard",        icon: LayoutDashboard },
  { title: "Lịch hôm nay",   href: "/doctor/schedule/today",   icon: Clock },
  { title: "Bệnh nhân",       href: "/doctor/patients",         icon: Users },
  { title: "Kết quả khám",    href: "/doctor/results",          icon: FileText },
];

const adminNavItems = [
  { title: "Dashboard",       href: "/admin/dashboard",     icon: LayoutDashboard },
  { title: "Lịch hẹn",        href: "/admin/appointments",  icon: Calendar },
  { title: "Bác sĩ",          href: "/admin/doctors",       icon: Stethoscope },
  { title: "Lịch làm việc",   href: "/admin/schedules",     icon: CalendarDays },
  { title: "Bệnh nhân",       href: "/admin/patients",      icon: Users },
  { title: "Người dùng",      href: "/admin/users",         icon: UserCog },
  { title: "Dịch vụ",         href: "/admin/services",      icon: ClipboardList },
  { title: "Kiến thức AI",    href: "/admin/knowledge",     icon: BookOpen },
  { title: "Báo cáo",         href: "/admin/reports",       icon: BarChart },
];

const PATIENT_ACTIVE_APPOINTMENT_STATUSES = new Set([
  "pending",
  "confirmed",
  "rescheduled",
  "in_progress",
]);

// ── Logo SVG ────────────────────────────────────────────────────
// ── Main Sidebar Component ───────────────────────────────────────
export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const refreshKey = useRealtimeRefresh(["appointment:changed"]);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const navItems =
    user?.role === "admin"
      ? adminNavItems
      : user?.role === "doctor"
      ? doctorNavItems
      : patientNavItems;

  const dashboardHref =
    user?.role === "admin"
      ? "/admin/dashboard"
      : user?.role === "doctor"
      ? "/doctor/dashboard"
      : "/patient/dashboard";

  // Profile route theo role
  const profileHref =
    user?.role === "admin"
      ? "/admin/profile"
      : user?.role === "doctor"
      ? "/doctor/profile"
      : "/patient/profile";

  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    if (user && user.role === "patient") {
      axiosInstance.get("/appointments")
        .then(res => {
          const list = res.data.data || res.data.appointments || [];
          // Đếm lịch hẹn còn active: pending, confirmed, rescheduled
          const active = Array.isArray(list)
            ? list.filter((a) => PATIENT_ACTIVE_APPOINTMENT_STATUSES.has(a.status) && !isAppointmentOverdue(a))
            : [];
          setPendingCount(active.length);
        })
        .catch(console.error);
    } else {
      setPendingCount(0);
    }
  }, [user, refreshKey]);

  const handleLogout = () => {
    setUserMenuOpen(false);
    logout();
  };

  const handleGoProfile = () => {
    setUserMenuOpen(false);
    setMobileOpen(false);
    navigate(profileHref);
  };

  const handleGoSettings = () => {
    setUserMenuOpen(false);
    setMobileOpen(false);
    if (user?.role === "admin")   navigate("/admin/settings");
    else if (user?.role === "doctor")  navigate("/doctor/settings");
    else navigate("/patient/settings");
  };

  // ── Shared sidebar inner content ─────────────────────────────
  const SidebarContent = () => (
    <div className="flex h-full flex-col">
      {/* Logo */}
      <div className="flex h-16 shrink-0 items-center gap-2 border-b px-5">
        <Link
          to={dashboardHref}
          onClick={() => setMobileOpen(false)}
          className="flex min-w-0 items-center gap-3 rounded-lg transition-opacity hover:opacity-85"
          aria-label="Về dashboard"
        >
          <ToothIcon className="h-8 w-8 shrink-0 text-[#338B9C]" />
          <span className="truncate text-lg font-bold text-foreground">DentaCare</span>
        </Link>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="space-y-1.5">
          {navItems.map((item) => (
            <li key={item.href}>
              <NavLink
                to={item.href}
                end={item.href.endsWith("dashboard")}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  cn(
                    "group flex min-h-11 items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )
                }
              >
                <div className="flex min-w-0 items-center gap-3">
                  <item.icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.title}</span>
                </div>
                {item.href === "/patient/appointments" && pendingCount > 0 && (
                  <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-yellow-500 px-1 text-[10px] font-bold text-white">
                    {pendingCount > 9 ? "9+" : pendingCount}
                  </span>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* User Menu — popup khi click avatar */}
      <div className="relative shrink-0 border-t p-3">
        {/* Popup menu — hiện phía trên khi userMenuOpen = true */}
        {userMenuOpen && (
          <>
            {/* Backdrop trong suốt để click ra ngoài đóng menu */}
            <div
              className="fixed inset-0 z-10"
              onClick={() => setUserMenuOpen(false)}
            />
            <div className="absolute bottom-full left-3 right-3 z-20 mb-2 overflow-hidden rounded-xl border bg-card shadow-xl animate-in slide-in-from-bottom-2 duration-150">
              {/* Header mini */}
              <div className="flex items-center gap-3 px-4 py-3 border-b bg-muted/40">
                <UserAvatar
                  avatar={user?.avatar}
                  name={user?.fullName}
                  email={user?.email}
                  cacheKey={user?.updatedAt}
                  size="xs"
                  className="ring-0"
                />
                <div className="min-w-0">
                  <p className="text-sm font-semibold truncate">{user?.fullName}</p>
                  <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                </div>
              </div>
              {/* Options */}
              <div className="py-1">
                <button
                  onClick={handleGoProfile}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-sm hover:bg-muted transition-colors"
                >
                  <User className="h-4 w-4 text-muted-foreground" />
                  Hồ sơ cá nhân
                </button>
                {/* Cài đặt — hiện cho tất cả roles */}
                <button
                  onClick={handleGoSettings}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-sm hover:bg-muted transition-colors"
                >
                  <Settings className="h-4 w-4 text-muted-foreground" />
                  {user?.role === "admin" ? "Cài đặt hệ thống" : "Cài đặt"}
                </button>
                <div className="my-1 border-t" />
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-destructive hover:bg-destructive/10 transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  Đăng xuất
                </button>
              </div>
            </div>
          </>
        )}

        {/* Trigger button — click để mở/đóng menu */}
        <button
          onClick={() => setUserMenuOpen((v) => !v)}
          className="group flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left transition-colors hover:bg-muted"
          aria-expanded={userMenuOpen}
          aria-label="Menu người dùng"
        >
          <UserAvatar
            avatar={user?.avatar}
            name={user?.fullName}
            email={user?.email}
            cacheKey={user?.updatedAt}
            size="sm"
            className={cn(
              "bg-muted transition-all",
              userMenuOpen ? "ring-primary" : "ring-transparent group-hover:ring-primary"
            )}
          />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium truncate">{user?.fullName}</p>
            <p className="text-xs text-muted-foreground capitalize">{user?.role}</p>
          </div>
          <ChevronUp
            className={cn(
              "h-4 w-4 text-muted-foreground transition-transform duration-200 shrink-0",
              userMenuOpen ? "rotate-180" : ""
            )}
          />
        </button>
      </div>
    </div>
  );

  return (

    <>
      {/* ── Mobile Top Bar ─────────────────────────────────────── */}
      <div className="sticky top-0 z-50 flex h-16 items-center justify-between border-b bg-card/95 px-4 shadow-sm backdrop-blur lg:hidden">
        <Link
          to={dashboardHref}
          onClick={() => setMobileOpen(false)}
          className="flex min-w-0 items-center gap-3 transition-opacity hover:opacity-85"
          aria-label="Về dashboard"
        >
          <ToothIcon className="h-8 w-8 shrink-0 text-[#338B9C]" />
          <span className="truncate text-lg font-bold">DentaCare</span>
        </Link>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>

      {/* ── Mobile Backdrop ────────────────────────────────────── */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* ── Mobile Sidebar ─────────────────────────────────────── */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-[min(18rem,86vw)] border-r bg-card shadow-2xl transition-transform duration-300 lg:hidden",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <SidebarContent />
      </aside>

      {/* ── Desktop Sidebar ────────────────────────────────────── */}
      <aside className="fixed inset-y-0 left-0 z-50 hidden w-64 flex-col border-r bg-card/95 shadow-sm backdrop-blur lg:flex">
        <SidebarContent />
      </aside>
    </>
  );
}
