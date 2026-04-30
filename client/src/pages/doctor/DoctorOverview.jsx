import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Calendar,
  Users,
  CheckCircle,
  Clock,
  ArrowRight,
  Loader2,
  ClipboardList,
  AlertCircle,
} from "lucide-react";
import axiosInstance from "@/services/axiosInstance";
import { toast } from "sonner";
import { usePageFocus } from "@/hooks/usePageFocus";

export default function DoctorOverview() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await axiosInstance.get("/appointments");
      setAppointments(res.data.data || []);
    } catch (error) {
      console.error("Failed to fetch appointments:", error);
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
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const stats = {
    todayAppointments: appointments.filter((a) => {
      const d = new Date(a.appointmentDate || a.date || 0);
      return d >= today && d < tomorrow && a.status !== "cancelled";
    }).length,
    pendingAppointments: appointments.filter((a) => a.status === "pending").length,
    completedAppointments: appointments.filter((a) => a.status === "completed").length,
    totalAppointments: appointments.length,
    // Unique patients
    totalPatients: new Set(
      appointments
        .filter((a) => a.patientId?._id || a.patientId)
        .map((a) => (a.patientId?._id || a.patientId).toString())
    ).size,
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
      pending:     { label: "Chờ khám",    cls: "bg-yellow-50 text-yellow-700 border-yellow-200" },
      confirmed:   { label: "Đã xác nhận", cls: "bg-blue-50 text-blue-700 border-blue-200" },
      completed:   { label: "Hoàn thành",  cls: "bg-green-50 text-green-700 border-green-200" },
      cancelled:   { label: "Đã hủy",      cls: "bg-red-50 text-red-700 border-red-200" },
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
        <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Xin chào, BS. {user?.fullName}! 👋
        </h1>
        <p className="mt-1 text-muted-foreground">
          Đây là tổng quan về lịch khám của bạn hôm nay.
        </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card className="stat-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Lịch hôm nay
            </CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">
              {stats.todayAppointments}
            </div>
          </CardContent>
        </Card>

        <Card className="stat-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Chờ khám
            </CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {stats.pendingAppointments}
            </div>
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
          </CardContent>
        </Card>

        <Card className="stat-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Tổng bệnh nhân
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalPatients}</div>
          </CardContent>
        </Card>

        <Card className="stat-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Tổng lịch hẹn
            </CardTitle>
            <ClipboardList className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalAppointments}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Appointments */}
        <Card className="soft-card">
          <CardHeader>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <CardTitle>Lịch khám gần đây</CardTitle>
                <CardDescription>Các cuộc hẹn cần xử lý</CardDescription>
              </div>
              <Button variant="outline" size="sm" asChild>
                {/* FIX: Link đúng route */}
                <Link to="/doctor/schedule/today">Xem tất cả</Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {recentAppointments.length > 0 ? (
              <div className="space-y-4">
                {recentAppointments.map((appt) => {
                  const patientName = appt.patientId?.fullName || "Bệnh nhân";
                  const serviceName = appt.serviceId?.name || "Dịch vụ";
                  const apptDate = appt.appointmentDate || appt.date;
                  const apptTime = appt.startTime || appt.timeSlot || "";
                  return (
                    <div
                      key={appt._id}
                      className="flex flex-col gap-3 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <p className="font-medium">{patientName}</p>
                        <p className="text-sm text-muted-foreground">
                          {serviceName}
                          {apptDate && ` · ${new Date(apptDate).toLocaleDateString("vi-VN")}`}
                          {apptTime && ` lúc ${apptTime}`}
                        </p>
                      </div>
                      {getStatusBadge(appt.status)}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <AlertCircle className="h-12 w-12 text-muted-foreground mb-3" />
                <p className="text-muted-foreground">Chưa có lịch hẹn nào</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card className="soft-card">
          <CardHeader>
            <CardTitle>Truy cập nhanh</CardTitle>
            <CardDescription>Các tính năng thường dùng</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {/* FIX: Correct route */}
            <Link
              to="/doctor/schedule/today"
              className="interactive-row flex items-center gap-3"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Calendar className="h-5 w-5" />
              </div>
              <div className="flex-1 text-left">
                <p className="font-medium">Lịch khám hôm nay</p>
                <p className="text-sm text-muted-foreground">
                  Xem và quản lý lịch khám của bạn
                </p>
              </div>
              <ArrowRight className="h-5 w-5 text-muted-foreground" />
            </Link>

            <Link
              to="/doctor/patients"
              className="interactive-row flex items-center gap-3"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Users className="h-5 w-5" />
              </div>
              <div className="flex-1 text-left">
                <p className="font-medium">Bệnh nhân của tôi</p>
                <p className="text-sm text-muted-foreground">
                  Xem danh sách bệnh nhân
                </p>
              </div>
              <ArrowRight className="h-5 w-5 text-muted-foreground" />
            </Link>

            <Link
              to="/doctor/results"
              className="interactive-row flex items-center gap-3"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <ClipboardList className="h-5 w-5" />
              </div>
              <div className="flex-1 text-left">
                <p className="font-medium">Cập nhật kết quả khám</p>
                <p className="text-sm text-muted-foreground">
                  Nhập chẩn đoán và đơn thuốc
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
