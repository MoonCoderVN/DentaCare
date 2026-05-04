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
            return (
                <Badge variant="outline" className="border-orange-200 bg-orange-50 text-orange-700">
                    Quá hạn
                </Badge>
            );
        }

        const statusConfig = {
            pending: { label: "Chờ xác nhận", variant: "secondary" },
            confirmed: { label: "Đã xác nhận", variant: "default" },
            completed: { label: "Hoàn thành", variant: "outline" },
            cancelled: { label: "Đã hủy", variant: "destructive" },
            rescheduled: { label: "Đổi lịch", variant: "secondary" },
            in_progress: { label: "Đang khám", variant: "default" },
        };
        const config = statusConfig[status] || { label: status, variant: "secondary" };
        return <Badge variant={config.variant}>{config.label}</Badge>;
    };

    if (loading) {
        return (
            <div className="flex h-[50vh] items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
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
                    <p className="mt-1 text-muted-foreground">Tổng quan hệ thống phòng khám nha khoa</p>
                </div>
                <Button asChild>
                    <Link to="/admin/reports">
                        <BarChart3 className="mr-2 h-4 w-4" />
                        Xem báo cáo
                    </Link>
                </Button>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {statCards.map((stat) => (
                    <Card key={stat.title} className="stat-card">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">
                                {stat.title}
                            </CardTitle>
                            <div className={`rounded-lg p-2 ${stat.bgColor}`}>
                                <stat.icon className={`h-4 w-4 ${stat.color}`} />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stat.value}</div>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                <span>{stat.description}</span>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <Card className="soft-card">
                    <CardHeader className="flex flex-row items-center gap-2 pb-2">
                        <CheckCircle2 className="h-5 w-5 text-green-500" />
                        <CardTitle className="text-base">Hoàn thành</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-green-600">
                            {stats?.completedAppointments || 0}
                        </div>
                        <p className="text-sm text-muted-foreground">lịch hẹn thành công</p>
                    </CardContent>
                </Card>

                <Card className="soft-card">
                    <CardHeader className="flex flex-row items-center gap-2 pb-2">
                        <Clock className="h-5 w-5 text-amber-500" />
                        <CardTitle className="text-base">Chờ xác nhận</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-amber-600">
                            {stats?.pendingAppointments || 0}
                        </div>
                        <p className="text-sm text-muted-foreground">lịch hẹn cần xử lý</p>
                    </CardContent>
                </Card>

                <Card className="soft-card">
                    <CardHeader className="flex flex-row items-center gap-2 pb-2">
                        <AlertCircle className="h-5 w-5 text-orange-500" />
                        <CardTitle className="text-base">Quá hạn</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-orange-600">
                            {overdueAppointmentsCount}
                        </div>
                        <p className="text-sm text-muted-foreground">lịch hẹn đã quá giờ</p>
                    </CardContent>
                </Card>

                <Card className="soft-card">
                    <CardHeader className="flex flex-row items-center gap-2 pb-2">
                        <AlertCircle className="h-5 w-5 text-red-500" />
                        <CardTitle className="text-base">Đã hủy</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-red-600">
                            {stats?.cancelledAppointments || 0}
                        </div>
                        <p className="text-sm text-muted-foreground">lịch hẹn bị hủy</p>
                    </CardContent>
                </Card>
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
                                            className="flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between"
                                        >
                                            <div className="min-w-0 space-y-1">
                                                <p className="font-medium">{patientName}</p>
                                                <p className="text-sm text-muted-foreground">
                                                    {serviceName} - BS. {doctorName}
                                                </p>
                                            </div>
                                            <div className="space-y-1 sm:text-right">
                                                <p className="text-sm font-medium">
                                                    {date ? new Date(date).toLocaleDateString("vi-VN") : "-"} - {time || "-"}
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
                    <CardContent className="space-y-3">
                        <Button variant="outline" className="w-full justify-start whitespace-normal text-left" asChild>
                            <Link to="/admin/appointments">
                                <Calendar className="mr-2 h-4 w-4" />
                                Quản lý lịch hẹn
                            </Link>
                        </Button>
                        <Button variant="outline" className="w-full justify-start whitespace-normal text-left" asChild>
                            <Link to="/admin/doctors">
                                <Stethoscope className="mr-2 h-4 w-4" />
                                Quản lý bác sĩ
                            </Link>
                        </Button>
                        <Button variant="outline" className="w-full justify-start whitespace-normal text-left" asChild>
                            <Link to="/admin/services">
                                <TrendingUp className="mr-2 h-4 w-4" />
                                Quản lý dịch vụ
                            </Link>
                        </Button>
                        <Button variant="outline" className="w-full justify-start whitespace-normal text-left" asChild>
                            <Link to="/admin/knowledge">
                                <Database className="mr-2 h-4 w-4" />
                                Cập nhật Kiến thức AI
                            </Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default AdminOverview;
