import { useEffect, useState, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Calendar, Clock, User, Loader2, Plus, Edit2, Search, Eye, XCircle, ClipboardList, Stethoscope } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import axiosInstance from "../../services/axiosInstance";
import { usePageFocus } from "@/hooks/usePageFocus";
import { useRealtimeRefresh } from "@/hooks/useRealtimeEvent";
import { canPatientModifyAppointment, getAppointmentDateTime, isAppointmentOverdue, isAppointmentWithinHours } from "@/utils/appointmentStatus";

const STATUS_FILTERS = [
  { value: "all", label: "Tất cả" },
  { value: "pending", label: "Chờ xác nhận" },
  { value: "confirmed", label: "Đã xác nhận" },
  { value: "rescheduled", label: "Đã đổi lịch" },
  { value: "in_progress", label: "Đang khám" },
  { value: "completed", label: "Hoàn thành" },
  { value: "cancelled", label: "Đã hủy" },
];

const STATUS_CONFIG = {
  pending: { label: "Chờ xác nhận", cls: "border-yellow-200 bg-yellow-50 text-yellow-700" },
  confirmed: { label: "Đã xác nhận", cls: "border-blue-200 bg-blue-50 text-blue-700" },
  in_progress: { label: "Đang khám", cls: "border-indigo-200 bg-indigo-50 text-indigo-700" },
  completed: { label: "Hoàn thành", cls: "border-green-200 bg-green-50 text-green-700" },
  cancelled: { label: "Đã hủy", cls: "border-red-200 bg-red-50 text-red-700" },
  rescheduled: { label: "Đã đổi lịch", cls: "border-purple-200 bg-purple-50 text-purple-700" },
};

const formatDate = (value) => (value ? new Date(value).toLocaleDateString("vi-VN") : "-");
const getEffectiveDate = (appt) => appt.appointmentDate || appt.date;
const getEffectiveTime = (appt) => appt.startTime || appt.timeSlot;
const getDoctorName = (appt) => appt.doctorId?.userId?.fullName || appt.doctorId?.name || appt.doctorName || "Đang cập nhật";
const getServiceName = (appt) => appt.serviceId?.name || appt.serviceName || "Dịch vụ nha khoa";

const getStatusBadge = (appointment) => {
  if (isAppointmentOverdue(appointment)) return <span className="badge-status-overdue">Quá hạn</span>;
  const MAP = {
    pending:     <span className="badge-status-pending">Chờ xác nhận</span>,
    confirmed:   <span className="badge-status-confirmed">Đã xác nhận</span>,
    in_progress: <span className="badge-status-confirmed">Đang khám</span>,
    completed:   <span className="badge-status-completed">Hoàn thành</span>,
    cancelled:   <span className="badge-status-cancelled">Đã hủy</span>,
    rescheduled: <span className="badge-status-pending">Đã đổi lịch</span>,
  };
  return MAP[appointment?.status] ?? <span className="badge-status-pending">{appointment?.status || "Không rõ"}</span>;
};

export default function PatientAppointmentsPage() {
  const refreshKey = useRealtimeRefresh(["appointment:changed"]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [showReschedule, setShowReschedule] = useState(false);
  const [rescheduleAppt, setRescheduleAppt] = useState(null);
  const [rescheduleId, setRescheduleId] = useState(null);
  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState("");
  const [availableSlots, setAvailableSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [isRescheduling, setIsRescheduling] = useState(false);
  const [showCancel, setShowCancel] = useState(false);
  const [cancelId, setCancelId] = useState(null);
  const [cancelReason, setCancelReason] = useState("");
  const [isCancelling, setIsCancelling] = useState(false);

  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const params = filter !== "all" ? `?status=${filter}` : "";
      const response = await axiosInstance.get(`/appointments${params}`);
      setAppointments(response.data.data || response.data.appointments || []);
    } catch (error) {
      console.error("Failed to fetch appointments:", error);
      if (error.response?.status !== 404) toast.error("Không thể tải danh sách lịch hẹn");
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments, refreshKey]);

  usePageFocus(useCallback(() => fetchAppointments(), [fetchAppointments]));

  const filteredAppointments = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();
    return appointments.filter((apt) => {
      const matchesSearch =
        getDoctorName(apt).toLowerCase().includes(term) ||
        getServiceName(apt).toLowerCase().includes(term);
      const matchesStatus = filter === "all" || apt.status === filter;
      return matchesSearch && matchesStatus;
    });
  }, [appointments, filter, searchTerm]);

  const statusCounts = useMemo(() => {
    const counts = { all: appointments.length };
    appointments.forEach((apt) => {
      counts[apt.status] = (counts[apt.status] || 0) + 1;
    });
    return counts;
  }, [appointments]);

  const canModify = (appointment) => canPatientModifyAppointment(appointment);

  const openDetail = (appointment) => {
    setSelectedAppointment(appointment);
    setShowDetailDialog(true);
  };

  const openReschedule = (appointment) => {
    if (isAppointmentOverdue(appointment)) {
      toast.error("Lịch hẹn đã quá hạn, không thể đổi lịch");
      return;
    }
    if (isAppointmentWithinHours(appointment, 2)) {
      toast.error("Không thể đổi lịch trong vòng 2 giờ trước khi khám. Vui lòng liên hệ phòng khám để được hỗ trợ.");
      return;
    }
    setRescheduleAppt(appointment);
    setRescheduleId(appointment._id);
    setNewDate("");
    setNewTime("");
    setAvailableSlots([]);
    setShowReschedule(true);
  };

  const fetchSlotsForReschedule = async (date) => {
    if (!date || !rescheduleAppt) return;
    setSlotsLoading(true);
    setAvailableSlots([]);
    setNewTime("");
    try {
      const doctorId = rescheduleAppt.doctorId?._id || rescheduleAppt.doctorId;
      const serviceId = rescheduleAppt.serviceId?._id || rescheduleAppt.serviceId;
      const res = await axiosInstance.get(`/doctors/${doctorId}/available-slots?date=${date}&serviceId=${serviceId}`);
      setAvailableSlots(res.data.data?.slots || []);
    } catch {
      toast.error("Không thể tải khung giờ trống");
    } finally {
      setSlotsLoading(false);
    }
  };

  const handleReschedule = async () => {
    if (!newDate || !newTime) {
      toast.error("Vui lòng chọn ngày và giờ mới");
      return;
    }
    setIsRescheduling(true);
    try {
      await axiosInstance.put(`/appointments/${rescheduleId}/reschedule`, { newDate, newTime });
      toast.success("Đổi lịch thành công");
      setShowReschedule(false);
      fetchAppointments();
    } catch (error) {
      toast.error(error.response?.data?.message || "Không thể đổi lịch");
    } finally {
      setIsRescheduling(false);
    }
  };

  const openCancel = (appointment) => {
    if (isAppointmentOverdue(appointment)) {
      toast.error("Lịch hẹn đã quá hạn, không thể hủy lịch");
      return;
    }
    if (isAppointmentWithinHours(appointment, 2)) {
      toast.error("Không thể hủy lịch trong vòng 2 giờ trước khi khám. Vui lòng liên hệ phòng khám để được hỗ trợ.");
      return;
    }
    setCancelId(appointment._id);
    setCancelReason("");
    setShowCancel(true);
  };

  const handleCancel = async () => {
    setIsCancelling(true);
    try {
      await axiosInstance.delete(`/appointments/${cancelId}`, { data: { reason: cancelReason } });
      toast.success("Hủy lịch hẹn thành công");
      setShowCancel(false);
      fetchAppointments();
    } catch (error) {
      toast.error(error.response?.data?.message || "Không thể hủy lịch hẹn");
    } finally {
      setIsCancelling(false);
    }
  };

  const minDate = new Date().toISOString().split("T")[0];
  const maxDate = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="page-heading">
          <div className="space-y-2"><div className="skeleton h-4 w-20" /><div className="skeleton h-8 w-48" /><div className="skeleton h-4 w-64" /></div>
          <div className="skeleton h-9 w-32 rounded-full" />
        </div>
        <div className="soft-card p-4 space-y-3">
          <div className="flex gap-2">{[1,2,3,4].map(i=><div key={i} className="skeleton h-8 w-24 rounded-full" />)}</div>
          <div className="skeleton h-10 w-full rounded-2xl" />
        </div>
        <div className="soft-card p-4 space-y-3">
          {[1,2,3,4,5].map(i=><div key={i} className="skeleton h-14 w-full rounded-xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="page-heading">
        <div className="min-w-0">
          <p className="text-sm font-medium text-primary">Lịch hẹn</p>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Lịch hẹn của tôi</h1>
          <p className="mt-1 text-muted-foreground">Theo dõi, đổi lịch hoặc hủy những lịch còn hiệu lực.</p>
        </div>
        <Button asChild>
          <Link to="/patient/book">
            <Plus className="mr-2 h-4 w-4" />
            Đặt lịch mới
          </Link>
        </Button>
      </div>

      <Card className="soft-card">
        <CardContent className="space-y-3 p-4">
          {/* Filter pills */}
          <div className="flex flex-wrap gap-2">
            {STATUS_FILTERS.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setFilter(item.value)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-all duration-150 ${
                  filter === item.value
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "border border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground"
                }`}
              >
                {item.label}
                <span className={`rounded-full px-1.5 py-0.5 text-xs font-semibold ${
                  filter === item.value ? "bg-white/20" : "bg-muted"
                }`}>{statusCounts[item.value] || 0}</span>
              </button>
            ))}
          </div>
          {/* Search */}
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Tìm theo bác sĩ hoặc dịch vụ..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="field-input pl-10"
            />
          </div>
        </CardContent>
      </Card>

      <Card className="soft-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-primary" />
            Danh sách lịch hẹn
          </CardTitle>
          <CardDescription>Hiển thị {filteredAppointments.length} lịch hẹn phù hợp</CardDescription>
        </CardHeader>
        <CardContent>
          {filteredAppointments.length === 0 ? (
            <EmptyAppointments />
          ) : (
            <>
              <div className="hidden rounded-xl border md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Bác sĩ</TableHead>
                      <TableHead>Dịch vụ</TableHead>
                      <TableHead>Ngày giờ</TableHead>
                      <TableHead>Trạng thái</TableHead>
                      <TableHead className="text-right">Thao tác</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredAppointments.map((apt) => (
                      <TableRow key={apt._id} className="cursor-pointer hover:bg-muted/50" onClick={() => openDetail(apt)}>
                        <TableCell>
                          <div className="font-medium">BS. {getDoctorName(apt)}</div>
                        </TableCell>
                        <TableCell>{getServiceName(apt)}</TableCell>
                        <TableCell>
                          <div className="space-y-0.5">
                            <p>{formatDate(getEffectiveDate(apt))}</p>
                            <p className="text-sm text-muted-foreground">{getEffectiveTime(apt) || "-"}</p>
                          </div>
                        </TableCell>
                        <TableCell>{getStatusBadge(apt)}</TableCell>
                        <TableCell>
                          <AppointmentActions appointment={apt} canModify={canModify(apt)} onDetail={openDetail} onReschedule={openReschedule} onCancel={openCancel} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="space-y-3 md:hidden">
                {filteredAppointments.map((apt) => (
                  <AppointmentCard
                    key={apt._id}
                    appointment={apt}
                    canModify={canModify(apt)}
                    onDetail={openDetail}
                    onReschedule={openReschedule}
                    onCancel={openCancel}
                  />
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <AppointmentDetailDialog open={showDetailDialog} onOpenChange={setShowDetailDialog} appointment={selectedAppointment} />

      <Dialog open={showReschedule} onOpenChange={setShowReschedule}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Đổi lịch khám</DialogTitle>
            <DialogDescription>Chọn ngày và khung giờ mới cho lịch hẹn.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Ngày mới</Label>
              <Input
                type="date"
                value={newDate}
                min={minDate}
                max={maxDate}
                onChange={(e) => {
                  setNewDate(e.target.value);
                  fetchSlotsForReschedule(e.target.value);
                }}
              />
            </div>
            {newDate && (
              <div className="space-y-2">
                <Label>Giờ mới</Label>
                {slotsLoading ? (
                  <div className="flex items-center gap-2 rounded-xl border p-4 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Đang tải khung giờ trống...
                  </div>
                ) : availableSlots.filter((slot) => slot.available).length === 0 ? (
                  <p className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
                    Không có khung giờ trống vào ngày này. Vui lòng chọn ngày khác.
                  </p>
                ) : (
                  <div className="grid grid-cols-3 gap-2">
                    {availableSlots.map((slot) => (
                      <Button
                        key={slot.time}
                        type="button"
                        variant={newTime === slot.time ? "default" : "outline"}
                        disabled={!slot.available}
                        onClick={() => slot.available && setNewTime(slot.time)}
                        className={!slot.available ? "opacity-40 line-through" : ""}
                      >
                        {slot.time}
                      </Button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowReschedule(false)}>
              Hủy
            </Button>
            <Button onClick={handleReschedule} disabled={isRescheduling || !newDate || !newTime}>
              {isRescheduling && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Xác nhận đổi lịch
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={showCancel} onOpenChange={setShowCancel}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận hủy lịch hẹn</AlertDialogTitle>
            <AlertDialogDescription className="space-y-3">
              <span className="block">Bạn có chắc chắn muốn hủy lịch hẹn này không? Hành động này không thể hoàn tác.</span>
              <Input
                placeholder="Lý do hủy (tùy chọn)"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
              />
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Không</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleCancel}
              disabled={isCancelling}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isCancelling && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Xác nhận hủy
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function AppointmentActions({ appointment, canModify, onDetail, onReschedule, onCancel }) {
  return (
    <div className="flex justify-end gap-2">
      <Button
        variant="ghost"
        size="icon"
        onClick={(e) => {
          e.stopPropagation();
          onDetail(appointment);
        }}
        title="Xem chi tiết"
      >
        <Eye className="h-4 w-4" />
      </Button>
      {canModify && (
        <>
          <Button
            variant="ghost"
            size="icon"
            className="text-orange-600 hover:text-orange-700"
            onClick={(e) => {
              e.stopPropagation();
              onReschedule(appointment);
            }}
            title="Đổi lịch"
          >
            <Edit2 className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="text-red-600 hover:text-red-700"
            onClick={(e) => {
              e.stopPropagation();
              onCancel(appointment);
            }}
            title="Hủy lịch"
          >
            <XCircle className="h-4 w-4" />
          </Button>
        </>
      )}
    </div>
  );
}

function AppointmentCard({ appointment, canModify, onDetail, onReschedule, onCancel }) {
  return (
    <div className="rounded-xl border bg-card p-4" style={{boxShadow:"var(--shadow-card)"}}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-semibold truncate">{getServiceName(appointment)}</p>
          <p className="mt-0.5 text-sm text-muted-foreground">BS. {getDoctorName(appointment)}</p>
        </div>
        {getStatusBadge(appointment)}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <Calendar className="h-3.5 w-3.5 text-primary" />
          {formatDate(getEffectiveDate(appointment))}
        </span>
        <span className="flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 text-primary" />
          {getEffectiveTime(appointment) || "-"}
        </span>
      </div>
      <div className="mt-3 flex justify-end gap-2 border-t pt-3">
        <button onClick={() => onDetail(appointment)} className="btn-ghost px-3 py-1.5 text-xs">Chi tiết</button>
        {canModify && (
          <>
            <button onClick={() => onReschedule(appointment)} className="btn-ghost px-3 py-1.5 text-xs text-orange-600" style={{borderColor:"rgb(254 215 170)"}}>Đổi lịch</button>
            <button onClick={() => onCancel(appointment)} className="inline-flex items-center justify-center rounded-full border border-red-200 bg-transparent px-3 py-1.5 text-xs font-semibold text-red-600 transition-all duration-150 hover:bg-red-50">Hủy</button>
          </>
        )}
      </div>
    </div>
  );
}

function AppointmentDetailDialog({ open, onOpenChange, appointment }) {
  if (!appointment) return null;

  const detailItems = [
    { label: "Bác sĩ", value: `BS. ${getDoctorName(appointment)}`, icon: User },
    { label: "Dịch vụ", value: getServiceName(appointment), icon: Stethoscope },
    { label: "Ngày khám", value: formatDate(getEffectiveDate(appointment)), icon: Calendar },
    { label: "Giờ khám", value: getEffectiveTime(appointment) || "-", icon: Clock },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[560px]">
        <DialogHeader>
          <DialogTitle>Chi tiết lịch hẹn</DialogTitle>
          <DialogDescription>Thông tin lịch khám và trạng thái hiện tại.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-xl border bg-muted/30 p-4">
            <div>
              <p className="text-sm text-muted-foreground">Trạng thái</p>
              <div className="mt-1">{getStatusBadge(appointment)}</div>
            </div>
            <div className="text-right text-sm text-muted-foreground">
              <p>Ngày đặt</p>
              <p className="font-medium text-foreground">{formatDate(appointment.createdAt)}</p>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {detailItems.map((item) => (
              <div key={item.label} className="flex gap-3 rounded-xl border p-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <item.icon className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{item.label}</p>
                  <p className="font-medium">{item.value}</p>
                </div>
              </div>
            ))}
          </div>
          {(appointment.notes || appointment.note) && (
            <InfoSection title="Ghi chú của bạn" content={appointment.notes || appointment.note} />
          )}
          {appointment.diagnosis && <InfoSection title="Chẩn đoán từ bác sĩ" content={appointment.diagnosis} tone="blue" />}
          {appointment.cancelReason && <InfoSection title="Lý do hủy" content={appointment.cancelReason} tone="red" />}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Đóng
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function InfoSection({ title, content, tone = "default" }) {
  const cls =
    tone === "blue"
      ? "border-blue-200 bg-blue-50 text-blue-900"
      : tone === "red"
      ? "border-red-200 bg-red-50 text-red-900"
      : "border-border bg-muted/30";
  return (
    <div className={`rounded-xl border p-3 ${cls}`}>
      <p className="text-sm font-medium">{title}</p>
      <p className="mt-1 text-sm leading-6">{content}</p>
    </div>
  );
}

function EmptyAppointments() {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-12 text-center">
      <ClipboardList className="mb-3 h-10 w-10 text-muted-foreground" />
      <p className="font-medium">Không tìm thấy lịch hẹn nào</p>
      <p className="mt-1 text-sm text-muted-foreground">Thử đổi bộ lọc hoặc đặt lịch mới.</p>
      <Button className="mt-4" asChild>
        <Link to="/patient/book">Đặt lịch mới</Link>
      </Button>
    </div>
  );
}
