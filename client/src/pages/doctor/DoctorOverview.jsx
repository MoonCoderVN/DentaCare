import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle,
  ClipboardList,
  Clock,
  Loader2,
  Stethoscope,
  Users,
} from "lucide-react";
import axiosInstance from "@/services/axiosInstance";
import { toast } from "sonner";
import { usePageFocus } from "@/hooks/usePageFocus";
import { useRealtimeRefresh } from "@/hooks/useRealtimeEvent";
import { isAppointmentOverdue } from "@/utils/appointmentStatus";

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("vi-VN", {
        weekday: "short",
        day: "2-digit",
        month: "2-digit",
      })
    : "Chưa có ngày";

const getAppointmentDateTime = (appointment) => {
  const date = appointment?.appointmentDate || appointment?.date;
  const time = appointment?.startTime || appointment?.timeSlot || "";
  if (!date) return null;

  const [hours = 0, minutes = 0] = String(time).split(":").map(Number);
  const value = new Date(date);
  value.setHours(hours || 0, minutes || 0, 0, 0);
  return value;
};

const getPatientName = (appointment) =>
  appointment?.patientId?.fullName || appointment?.patientName || "Bệnh nhân";

const getServiceName = (appointment) =>
  appointment?.serviceId?.name || appointment?.serviceName || "Dịch vụ nha khoa";

const getStatusBadge = (status, appointment) => {
  if (appointment && isAppointmentOverdue(appointment)) {
    return (
      <Badge variant="outline" className="border-orange-200 bg-orange-50 text-orange-700">
        Quá hạn
      </Badge>
    );
  }

  const config = {
    pending: { label: "Chờ khám", cls: "border-yellow-200 bg-yellow-50 text-yellow-700" },
    confirmed: { label: "Đã xác nhận", cls: "border-blue-200 bg-blue-50 text-blue-700" },
    in_progress: { label: "Đang khám", cls: "border-indigo-200 bg-indigo-50 text-indigo-700" },
    completed: { label: "Hoàn thành", cls: "border-green-200 bg-green-50 text-green-700" },
    cancelled: { label: "Đã hủy", cls: "border-red-200 bg-red-50 text-red-700" },
    rescheduled: { label: "Đã đổi lịch", cls: "border-purple-200 bg-purple-50 text-purple-700" },
  };
  const item = config[status] || { label: status || "Không rõ", cls: "" };
  return <Badge variant="outline" className={item.cls}>{item.label}</Badge>;
};

export default function DoctorOverview() {
  const { user } = useAuth();
  const refreshKey = useRealtimeRefresh(["appointment:changed", "exam-result:changed"]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await axiosInstance.get("/appointments");
      setAppointments(res.data.data || []);
    } catch (error) {
      console.error("Failed to fetch appointments:", error);
      if (!silent) toast.error("Không thể tải dữ liệu dashboard");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(() => fetchData(true), 60_000);
    return () => clearInterval(interval);
  }, [fetchData, refreshKey]);

  usePageFocus(useCallback(() => fetchData(true), [fetchData]));

  const today = useMemo(() => {
    const value = new Date();
    value.setHours(0, 0, 0, 0);
    return value;
  }, []);

  const tomorrow = useMemo(() => {
    const value = new Date(today);
    value.setDate(value.getDate() + 1);
    return value;
  }, [today]);

  const activeAppointments = appointments.filter((item) => !["cancelled", "completed"].includes(item.status));
  const todayAppointments = appointments.filter((item) => {
    const date = new Date(item.appointmentDate || item.date || 0);
    return date >= today && date < tomorrow && item.status !== "cancelled";
  });

  const nextAppointment = [...activeAppointments]
    .map((item) => ({ item, dateTime: getAppointmentDateTime(item) }))
    .filter(({ dateTime }) => dateTime && dateTime >= new Date())
    .sort((a, b) => a.dateTime - b.dateTime)[0]?.item;

  const stats = [
    {
      title: "Lịch hôm nay",
      value: todayAppointments.length,
      description: "ca khám trong ngày",
      icon: Clock,
      tone: "text-primary",
    },
    {
      title: "Chờ khám",
      value: appointments.filter((item) => ["pending", "confirmed", "rescheduled"].includes(item.status)).length,
      description: "cần theo dõi",
      icon: Calendar,
      tone: "text-yellow-600",
    },
    {
      title: "Đang khám",
      value: appointments.filter((item) => item.status === "in_progress").length,
      description: "đang xử lý",
      icon: Stethoscope,
      tone: "text-indigo-600",
    },
    {
      title: "Hoàn thành",
      value: appointments.filter((item) => item.status === "completed").length,
      description: "đã có kết quả",
      icon: CheckCircle,
      tone: "text-green-600",
    },
    {
      title: "Bệnh nhân",
      value: new Set(
        appointments
          .filter((item) => item.patientId?._id || item.patientId)
          .map((item) => (item.patientId?._id || item.patientId).toString())
      ).size,
      description: "đã từng khám",
      icon: Users,
      tone: "text-slate-700",
    },
  ];

  const recentAppointments = [...appointments]
    .sort((a, b) => {
      const dateA = getAppointmentDateTime(a) || new Date(a.appointmentDate || a.date || 0);
      const dateB = getAppointmentDateTime(b) || new Date(b.appointmentDate || b.date || 0);
      return dateB - dateA;
    })
    .slice(0, 5);

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden border-primary/10 bg-gradient-to-br from-primary/10 via-background to-sky-50 shadow-sm">
        <CardContent className="grid gap-6 p-6 lg:grid-cols-[1fr_360px] lg:p-8">
          <div className="min-w-0">
            <Badge variant="secondary" className="mb-3 w-fit">Doctor workspace</Badge>
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Xin chào, BS. {user?.fullName || "DentaCare"}
            </h1>
            <p className="mt-2 max-w-2xl text-muted-foreground">
              Theo dõi ca khám trong ngày, xử lý lịch hẹn và cập nhật kết quả khám từ một màn hình làm việc rõ ràng.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button asChild>
                <Link to="/doctor/schedule/today">
                  <Calendar className="mr-2 h-4 w-4" />
                  Xem lịch hôm nay
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link to="/doctor/results">Nhập kết quả khám</Link>
              </Button>
            </div>
          </div>

          <div className="rounded-2xl border bg-background/90 p-4 shadow-sm">
            <p className="text-sm font-medium text-muted-foreground">Lịch khám tiếp theo</p>
            {nextAppointment ? (
              <div className="mt-3 space-y-3">
                <div>
                  <p className="text-lg font-semibold">{getPatientName(nextAppointment)}</p>
                  <p className="text-sm text-muted-foreground">{getServiceName(nextAppointment)}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <Badge variant="outline">{formatDate(nextAppointment.appointmentDate || nextAppointment.date)}</Badge>
                  <Badge variant="outline">{nextAppointment.startTime || nextAppointment.timeSlot || "Chưa có giờ"}</Badge>
                  {getStatusBadge(nextAppointment.status, nextAppointment)}
                </div>
              </div>
            ) : (
              <div className="mt-4 rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
                Chưa có lịch sắp tới cần xử lý.
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.title} className="stat-card">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{item.title}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${item.tone}`}>{item.value}</div>
                <p className="mt-1 text-xs text-muted-foreground">{item.description}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <Card className="soft-card">
          <CardHeader>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <CardTitle>Lịch khám gần đây</CardTitle>
                <CardDescription>Các cuộc hẹn cần theo dõi và xử lý</CardDescription>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link to="/doctor/schedule/today">Xem tất cả</Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {recentAppointments.length > 0 ? (
              <div className="space-y-3">
                {recentAppointments.map((appointment) => (
                  <div
                    key={appointment._id}
                    className="flex flex-col gap-3 rounded-xl border bg-background p-4 transition-colors hover:border-primary/30 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold">{getPatientName(appointment)}</p>
                      <p className="text-sm text-muted-foreground">{getServiceName(appointment)}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {formatDate(appointment.appointmentDate || appointment.date)}
                        {(appointment.startTime || appointment.timeSlot) && ` lúc ${appointment.startTime || appointment.timeSlot}`}
                      </p>
                    </div>
                    {getStatusBadge(appointment.status, appointment)}
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-10 text-center">
                <AlertCircle className="mb-3 h-10 w-10 text-muted-foreground" />
                <p className="font-medium">Chưa có lịch hẹn nào</p>
                <p className="mt-1 text-sm text-muted-foreground">Lịch mới sẽ xuất hiện tại đây khi bệnh nhân đặt khám.</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="soft-card">
          <CardHeader>
            <CardTitle>Truy cập nhanh</CardTitle>
            <CardDescription>Các luồng bác sĩ dùng thường xuyên</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              {
                to: "/doctor/schedule/today",
                title: "Lịch khám hôm nay",
                desc: "Xem lịch hẹn, ca làm việc và cập nhật trạng thái",
                icon: Calendar,
              },
              {
                to: "/doctor/patients",
                title: "Bệnh nhân của tôi",
                desc: "Tra cứu hồ sơ, lịch hẹn và lịch sử khám",
                icon: Users,
              },
              {
                to: "/doctor/results",
                title: "Kết quả khám",
                desc: "Nhập chẩn đoán, điều trị và lịch tái khám",
                icon: ClipboardList,
              },
            ].map((action) => {
              const Icon = action.icon;
              return (
                <Link key={action.to} to={action.to} className="interactive-row flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1 text-left">
                    <p className="font-medium">{action.title}</p>
                    <p className="text-sm text-muted-foreground">{action.desc}</p>
                  </div>
                  <ArrowRight className="h-5 w-5 text-muted-foreground" />
                </Link>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
