import React, { useEffect, useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    Calendar,
    Users,
    Stethoscope,
    TrendingUp,
    Clock,
    CheckCircle2,
    AlertCircle,
    BarChart3,
    Database,
    Loader2,
} from "lucide-react";
import { Link } from "react-router-dom";
import axiosInstance from "@/services/axiosInstance";
import { toast } from "sonner";
import { usePageFocus } from "@/hooks/usePageFocus";
import { useRealtimeRefresh } from "@/hooks/useRealtimeEvent";
import { isAppointmentOverdue } from "@/utils/appointmentStatus";

const normalizeAppointments = (responseData) => {
    if (Array.isArray(responseData?.data)) return responseData.data;
    if (Array.isArray(responseData?.appointments)) return responseData.appointments;
    if (Array.isArray(responseData)) return responseData;
    return [];
};

const AdminOverview = () => {
    const refreshKey = useRealtimeRefresh([
        "appointment:changed",
        "service:changed",
        "doctor:changed",
        "patient:changed",
        "user:changed",
        "exam-result:changed",
    ]);
    const [stats, setStats] = useState(null);
    const [recentAppointments, setRecentAppointments] = useState([]);
    const [overdueAppointmentsCount, setOverdueAppointmentsCount] = useState(0);
    const [loading, setLoading] = useState(true);

    const fetchDashboardData = useCallback(async (silent = false) => {
        if (!silent) setLoading(true);
        try {
            const [statsRes, apptsRes] = await Promise.allSettled([
                axiosInstance.get("/admin/stats"),
                axiosInstance.get("/appointments/all"),
            ]);

            if (statsRes.status === "fulfilled") {
                setStats(statsRes.value.data.data);
            }

            if (apptsRes.status === "fulfilled") {
                const allAppts = normalizeAppointments(apptsRes.value.data);
                const recent = [...allAppts]
                    .sort((a, b) => new Date(b.createdAt || b.appointmentDate || b.date) - new Date(a.createdAt || a.appointmentDate || a.date))
                    .slice(0, 5);
                setRecentAppointments(recent);
                setOverdueAppointmentsCount(allAppts.filter(isAppointmentOverdue).length);
            } else {
                setRecentAppointments([]);
                setOverdueAppointmentsCount(0);
            }
        } catch (error) {
            console.error("Failed to fetch admin overview data:", error);
            if (!silent) toast.error("Không thể tải dữ liệu tổng quan");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchDashboardData();
        const interval = setInterval(() => fetchDashboardData(true), 60_000);
        return () => clearInterval(interval);
    }, [fetchDashboardData, refreshKey]);

    usePageFocus(useCallback(() => fetchDashboardData(true), [fetchDashboardData]));

    const getStatusBadge = (status, appointment) => {
        if (appointment && isAppointmentOverdue(appointment)) {
            return <span className="badge-status-overdue">Quá hạn</span>;
        }
        const MAP = {
            pending:     <span className="badge-status-pending">Chờ xác nhận</span>,
            confirmed:   <span className="badge-status-confirmed">Đã xác nhận</span>,
            completed:   <span className="badge-status-completed">Hoàn thành</span>,
            cancelled:   <span className="badge-status-cancelled">Đã hủy</span>,
            rescheduled: <span className="badge-status-pending">Đổi lịch</span>,
            in_progress: <span className="badge-status-confirmed">Đang khám</span>,
        };
        return MAP[status] ?? <span className="badge-status-pending">{status}</span>;
    };

    if (loading) {
        return (
            <div className="space-y-6">
                <div className="page-heading">
                    <div className="space-y-2">
                        <div className="skeleton h-8 w-48" />
                        <div className="skeleton h-4 w-64" />
                    </div>
                    <div className="skeleton h-9 w-32 rounded-full" />
                </div>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    {[1,2,3,4].map(i => (
                        <div key={i} className="stat-card p-5 space-y-3">
                            <div className="flex items-center justify-between">
                                <div className="skeleton h-4 w-24" />
                                <div className="skeleton h-8 w-8 rounded-lg" />
                            </div>
                            <div className="skeleton h-8 w-16" />
                            <div className="skeleton h-3 w-20" />
                        </div>
                    ))}
                </div>
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    {[1,2,3,4].map(i => <div key={i} className="soft-card p-5 space-y-3"><div className="skeleton h-4 w-20" /><div className="skeleton h-9 w-12" /></div>)}
                </div>
            </div>
        );
    }

    const statCards = [
        {
            title: "Tổng lịch hẹn",
            value: stats?.totalAppointments || 0,
            icon: Calendar,
            description: "Tất cả lịch hẹn",
            color: "text-blue-600",
            bgColor: "bg-blue-50",
        },
        {
            title: "Bệnh nhân",
            value: stats?.totalPatients || 0,
            icon: Users,
            description: "Tổng số bệnh nhân",
            color: "text-green-600",
            bgColor: "bg-green-50",
        },
        {
            title: "Bác sĩ",
            value: stats?.totalDoctors || 0,
            icon: Stethoscope,
            description: "Đang hoạt động",
            color: "text-purple-600",
            bgColor: "bg-purple-50",
        },
        {
            title: "Dịch vụ",
            value: stats?.totalServices || 0,
            icon: TrendingUp,
            description: "Đang cung cấp",
            color: "text-amber-600",
            bgColor: "bg-amber-50",
        },
    ];

    return (
        <div className="space-y-6">
            <div className="page-heading">
                <div className="min-w-0">
                    <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Dashboard Admin</h1>
                    <p className="mt-1 text-sm text-muted-foreground">Tổng quan hệ thống phòng khám nha khoa</p>
                </div>
                <Button asChild>
                    <Link to="/admin/reports">
                        <BarChart3 className="mr-2 h-4 w-4" />
                        Xem báo cáo
                    </Link>
                </Button>
            </div>

            {/* ── Primary stat cards ── */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {statCards.map((stat) => (
                    <Card key={stat.title} className="stat-card overflow-hidden">
                        {stat.title !== "Bệnh nhân" && (
                            <div className={`h-1 w-full ${stat.bgColor.replace("bg-","bg-").replace("-50","-400")}`} />
                        )}
                        <CardHeader className="flex flex-row items-center justify-between pb-2 pt-4">
                            <CardTitle className="text-sm font-medium text-muted-foreground">
                                {stat.title}
                            </CardTitle>
                            <div className={`rounded-xl p-2.5 ${stat.bgColor}`}>
                                <stat.icon className={`h-4 w-4 ${stat.color}`} />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-bold tabular-nums">{stat.value}</div>
                            <p className="mt-1 text-xs text-muted-foreground">{stat.description}</p>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* ── Secondary status cards ── */}
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                {[
                    { label: "Hoàn thành",    value: stats?.completedAppointments || 0,  note: "lịch thành công", icon: CheckCircle2, iconCls: "text-green-500", valCls: "text-green-600", bg: "bg-green-50" },
                    { label: "Chờ xác nhận",  value: stats?.pendingAppointments || 0,    note: "cần xử lý",       icon: Clock,        iconCls: "text-amber-500", valCls: "text-amber-600", bg: "bg-amber-50" },
                    { label: "Quá hạn",       value: overdueAppointmentsCount,            note: "đã quá giờ",     icon: AlertCircle,  iconCls: "text-orange-500", valCls: "text-orange-600", bg: "bg-orange-50" },
                    { label: "Đã hủy",        value: stats?.cancelledAppointments || 0,  note: "bị hủy",         icon: AlertCircle,  iconCls: "text-red-500",    valCls: "text-red-600",    bg: "bg-red-50" },
                ].map(s => (
                    <Card key={s.label} className="soft-card">
                        <CardContent className="flex items-center gap-4 p-5">
                            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${s.bg}`}>
                                <s.icon className={`h-5 w-5 ${s.iconCls}`} />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground">{s.label}</p>
                                <p className={`text-2xl font-bold tabular-nums ${s.valCls}`}>{s.value}</p>
                                <p className="text-xs text-muted-foreground">{s.note}</p>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                <Card className="soft-card lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Lịch hẹn gần đây</CardTitle>
                        <CardDescription>5 lịch hẹn mới nhất trong hệ thống</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {recentAppointments.length === 0 ? (
                            <p className="py-8 text-center text-muted-foreground">
                                Chưa có lịch hẹn nào
                            </p>
                        ) : (
                            <div className="space-y-4">
                                {recentAppointments.map((apt) => {
                                    const patientName = apt.patientId?.fullName || "-";
                                    const doctorName = apt.doctorId?.userId?.fullName || "-";
                                    const serviceName = apt.serviceId?.name || "-";
                                    const date = apt.appointmentDate || apt.date;
                                    const time = apt.startTime || apt.timeSlot;

                                    return (
                                        <div
                                            key={apt._id}
                                            className="interactive-row flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
                                        >
                                            <div className="min-w-0">
                                                <p className="text-sm font-semibold text-foreground">{patientName}</p>
                                                <p className="mt-0.5 text-xs text-muted-foreground">
                                                    {serviceName} · BS. {doctorName}
                                                </p>
                                            </div>
                                            <div className="flex shrink-0 flex-col items-start gap-1 sm:items-end">
                                                <p className="text-xs font-medium text-foreground">
                                                    {date ? new Date(date).toLocaleDateString("vi-VN") : "-"}{time ? ` lúc ${time}` : ""}
                                                </p>
                                                {getStatusBadge(apt.status, apt)}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                        <Button variant="outline" className="mt-4 w-full" asChild>
                            <Link to="/admin/appointments">Xem tất cả lịch hẹn</Link>
                        </Button>
                    </CardContent>
                </Card>

                <Card className="soft-card">
                    <CardHeader>
                        <CardTitle>Thao tác nhanh</CardTitle>
                        <CardDescription>Các chức năng thường dùng</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        {[
                            { to: "/admin/appointments", label: "Quản lý lịch hẹn",    icon: Calendar,   bg: "bg-blue-50",   iconCls: "text-blue-600" },
                            { to: "/admin/doctors",      label: "Quản lý bác sĩ",      icon: Stethoscope, bg: "bg-purple-50", iconCls: "text-purple-600" },
                            { to: "/admin/services",     label: "Quản lý dịch vụ",     icon: TrendingUp,  bg: "bg-amber-50",  iconCls: "text-amber-600" },
                            { to: "/admin/knowledge",    label: "Kiến thức AI",         icon: Database,    bg: "bg-green-50",  iconCls: "text-green-600" },
                        ].map(item => (
                            <Link key={item.to} to={item.to} className="interactive-row flex items-center gap-3">
                                <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${item.bg}`}>
                                    <item.icon className={`h-4 w-4 ${item.iconCls}`} />
                                </div>
                                <span className="text-sm font-medium">{item.label}</span>
                            </Link>
                        ))}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default AdminOverview;
