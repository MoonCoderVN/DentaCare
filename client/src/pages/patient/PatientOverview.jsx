import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Calendar,
  Clock,
  CheckCircle,
  AlertCircle,
  MessageSquare,
  ArrowRight,
  Loader2,
  CalendarClock,
} from "lucide-react";
import NotificationDropdown from "@/components/common/NotificationDropdown";
import axiosInstance from "@/services/axiosInstance";
import { toast } from "sonner";
import { usePageFocus } from "@/hooks/usePageFocus";

export default function PatientOverview() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [upcomingReminders, setUpcomingReminders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const [apptRes, historyRes] = await Promise.all([
        axiosInstance.get("/appointments"),
        axiosInstance.get("/patients/me/exam-results"),
      ]);
      setAppointments(apptRes.data.data || []);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const reminders = (historyRes.data.data || [])
        .filter((r) => r.nextDate && new Date(r.nextDate) >= today)
        .sort((a, b) => new Date(a.nextDate) - new Date(b.nextDate));
      setUpcomingReminders(reminders);
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error);
      if (!silent) toast.error("Không thể tải dữ liệu");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(() => fetchData(true), 60_000);
    return () => clearInterval(interval);
  }, [fetchData]);

  usePageFocus(useCallback(() => fetchData(true), [fetchData]));

  // Compute stats from real data
  const stats = {
    totalAppointments: appointments.length,
    upcomingAppointments: appointments.filter((a) =>
      ["pending", "confirmed", "rescheduled"].includes(a.status)
    ).length,
    completedAppointments: appointments.filter((a) => a.status === "completed").length,
  };

  const recentAppointments = [...appointments]
    .sort((a, b) => {
      const da = new Date(a.appointmentDate || a.date || 0);
      const db = new Date(b.appointmentDate || b.date || 0);
      return db - da;
    })
    .slice(0, 5);

  const getStatusBadge = (status) => {
    const config = {
      pending: { label: "Chờ xác nhận", cls: "bg-yellow-50 text-yellow-700 border-yellow-200" },
      confirmed: { label: "Đã xác nhận", cls: "bg-blue-50 text-blue-700 border-blue-200" },
      completed: { label: "Hoàn thành", cls: "bg-green-50 text-green-700 border-green-200" },
      cancelled: { label: "Đã hủy", cls: "bg-red-50 text-red-700 border-red-200" },
      rescheduled: { label: "Đã đổi lịch", cls: "bg-purple-50 text-purple-700 border-purple-200" },
    };
    const c = config[status] || { label: status, cls: "" };
    return <Badge variant="outline" className={c.cls}>{c.label}</Badge>;
  };

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="page-heading">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Xin chào, {user?.fullName}! 👋
          </h1>
          <p className="mt-1 text-muted-foreground">
            Chào mừng bạn quay trở lại. Đây là tổng quan về lịch hẹn của bạn.
          </p>
        </div>
        <NotificationDropdown />
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="stat-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Tổng lịch hẹn
            </CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalAppointments}</div>
            <p className="text-xs text-muted-foreground">tất cả thời gian</p>
          </CardContent>
        </Card>

        <Card className="stat-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Sắp tới
            </CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">
              {stats.upcomingAppointments}
            </div>
            <p className="text-xs text-muted-foreground">lịch hẹn chờ khám</p>
          </CardContent>
        </Card>

        <Card className="stat-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Hoàn thành
            </CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {stats.completedAppointments}
            </div>
            <p className="text-xs text-muted-foreground">lần khám xong</p>
          </CardContent>
        </Card>

        <Card className="stat-card border-primary bg-primary text-primary-foreground">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium opacity-90">
              Đặt lịch mới
            </CardTitle>
            <Calendar className="h-4 w-4 opacity-90" />
          </CardHeader>
          <CardContent>
            <Button
              variant="secondary"
              size="sm"
              className="w-full"
              asChild
            >
              <Link to="/patient/book">
                Đặt ngay
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* ── Nhắc tái khám sắp tới ── */}
        {upcomingReminders.length > 0 && (
          <Card className="border-amber-200 bg-amber-50 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <CalendarClock className="h-5 w-5 text-amber-600" />
                <CardTitle className="text-amber-800 text-base">Lịch tái khám sắp tới</CardTitle>
              </div>
              <CardDescription className="text-amber-700">
                Bác sĩ đã đề nghị bạn tái khám — nhớ đặt lịch trước để được ưu tiên
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {upcomingReminders.slice(0, 3).map((r) => {
                const daysLeft = Math.ceil(
                  (new Date(r.nextDate) - new Date()) / (1000 * 60 * 60 * 24)
                );
                const urgency =
                  daysLeft <= 3
                    ? "bg-red-100 text-red-700 border-red-300"
                    : daysLeft <= 7
                      ? "bg-orange-100 text-orange-700 border-orange-300"
                      : "bg-amber-100 text-amber-700 border-amber-300";
                return (
                  <div
                    key={r._id}
                    className="flex flex-col gap-3 rounded-lg border bg-white p-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{r.diagnosis}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Tái khám:{" "}
                        {new Date(r.nextDate).toLocaleDateString("vi-VN", {
                          weekday: "short",
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <Badge variant="outline" className={urgency}>
                        {daysLeft <= 0 ? "Hôm nay!" : `Còn ${daysLeft} ngày`}
                      </Badge>
                      <Button size="sm" asChild>
                        <Link to="/patient/book">Đặt lịch</Link>
                      </Button>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        )}

        {/* Recent Appointments */}
        <Card className="soft-card">
          <CardHeader>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <CardTitle>Lịch hẹn gần đây</CardTitle>
                <CardDescription>Các lịch hẹn của bạn</CardDescription>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link to="/patient/appointments">Xem tất cả</Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {recentAppointments.length > 0 ? (
              <div className="space-y-4">
                {recentAppointments.map((appt) => {
                  const serviceName = appt.serviceId?.name || "Dịch vụ";
                  const doctorName = appt.doctorId?.userId?.fullName || "Bác sĩ";
                  const apptDate = appt.appointmentDate || appt.date;
                  const apptTime = appt.startTime || appt.timeSlot || "";
                  return (
                    <Link
                      key={appt._id}
                      to="/patient/appointments"
                      className="flex flex-col gap-3 rounded-lg border p-3 transition-colors hover:bg-muted/50 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-left">{serviceName}</p>
                        <p className="text-sm text-muted-foreground text-left">
                          BS. {doctorName}
                          {apptDate && ` · ${new Date(apptDate).toLocaleDateString("vi-VN")}`}
                          {apptTime && ` lúc ${apptTime}`}
                        </p>
                      </div>
                      {getStatusBadge(appt.status)}
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <AlertCircle className="h-12 w-12 text-muted-foreground mb-3" />
                <p className="text-muted-foreground">Chưa có lịch hẹn nào</p>
                <Button className="mt-4" asChild>
                  <Link to="/patient/book">Đặt lịch ngay</Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Links */}
        <Card className="soft-card">
          <CardHeader>
            <CardTitle>Truy cập nhanh</CardTitle>
            <CardDescription>Các tính năng thường dùng</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link
              to="/patient/book"
              className="interactive-row flex items-center gap-3"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Calendar className="h-5 w-5" />
              </div>
              <div className="flex-1 text-left">
                <p className="font-medium">Đặt lịch hẹn</p>
                <p className="text-sm text-muted-foreground">
                  Chọn dịch vụ và bác sĩ phù hợp
                </p>
              </div>
              <ArrowRight className="h-5 w-5 text-muted-foreground" />
            </Link>

            <Link
              to="/patient/history"
              className="interactive-row flex items-center gap-3"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <CheckCircle className="h-5 w-5" />
              </div>
              <div className="flex-1 text-left">
                <p className="font-medium">Lịch sử khám</p>
                <p className="text-sm text-muted-foreground">
                  Xem kết quả khám và đơn thuốc
                </p>
              </div>
              <ArrowRight className="h-5 w-5 text-muted-foreground" />
            </Link>

            <Link
              to="/patient/chat"
              className="interactive-row flex items-center gap-3"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <MessageSquare className="h-5 w-5" />
              </div>
              <div className="flex-1 text-left">
                <p className="font-medium">Tư vấn trực tuyến</p>
                <p className="text-sm text-muted-foreground">
                  Hỏi đáp với trợ lý AI về nha khoa
                </p>
              </div>
              <ArrowRight className="h-5 w-5 text-muted-foreground" />
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
