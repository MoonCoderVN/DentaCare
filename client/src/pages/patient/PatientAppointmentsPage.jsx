import { useEffect, useState, useCallback } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Calendar, Clock, User, X, Loader2, Plus, Edit2, Search, Filter, Eye, XCircle } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import axiosInstance from "../../services/axiosInstance";
import { usePageFocus } from "@/hooks/usePageFocus";

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [showDetailDialog, setShowDetailDialog] = useState(false);

  // Reschedule modal state
  const [showReschedule, setShowReschedule] = useState(false);
  const [rescheduleAppt, setRescheduleAppt] = useState(null);
  const [rescheduleId, setRescheduleId] = useState(null);
  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState("");
  const [availableSlots, setAvailableSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [isRescheduling, setIsRescheduling] = useState(false);

  // Cancel dialog state
  const [showCancel, setShowCancel] = useState(false);
  const [cancelId, setCancelId] = useState(null);
  const [cancelReason, setCancelReason] = useState("");
  const [isCancelling, setIsCancelling] = useState(false);

  // ────────────────────────────────────────────────────
  // Fetch appointments
  // ────────────────────────────────────────────────────
  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const params = filter !== "all" ? `?status=${filter}` : "";
      const response = await axiosInstance.get(`/appointments${params}`);
      const list =
        response.data.data ||
        response.data.appointments ||
        [];
      setAppointments(list);
    } catch (error) {
      console.error("Failed to fetch appointments:", error);
      if (error.response?.status !== 404) {
        toast.error("Không thể tải danh sách lịch hẹn");
      }
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  // Refetch khi quay lại tab
  usePageFocus(useCallback(() => fetchAppointments(), [fetchAppointments]));

  const filteredAppointments = appointments.filter((apt) => {
    const term = searchTerm.toLowerCase();
    const doctorName = apt.doctorId?.userId?.fullName || apt.doctorId?.name || apt.doctorName || "";
    const serviceName = apt.serviceId?.name || apt.serviceName || "";

    const matchesSearch =
      doctorName.toLowerCase().includes(term) ||
      serviceName.toLowerCase().includes(term);

    const matchesStatus = filter === "all" || apt.status === filter;
    return matchesSearch && matchesStatus;
  });

  // ────────────────────────────────────────────────────
  // Helpers
  // ────────────────────────────────────────────────────
  const getEffectiveDate = (appt) => appt.appointmentDate || appt.date;
  const getEffectiveTime = (appt) => appt.startTime || appt.timeSlot;

  const getStatusBadge = (status) => {
    const map = {
      pending: "bg-yellow-50 text-yellow-700 border-yellow-200",
      confirmed: "bg-blue-50 text-blue-700 border-blue-200",
      in_progress: "bg-indigo-50 text-indigo-700 border-indigo-200",
      completed: "bg-green-50 text-green-700 border-green-200",
      cancelled: "bg-red-50 text-red-700 border-red-200",
      rescheduled: "bg-purple-50 text-purple-700 border-purple-200",
    };
    const labels = {
      pending: "Chờ xác nhận",
      confirmed: "Đã xác nhận",
      in_progress: "Đang khám",
      completed: "Hoàn thành",
      cancelled: "Đã hủy",
      rescheduled: "Đã đổi lịch — chờ xác nhận lại",
    };
    return (
      <Badge variant="outline" className={map[status] || ""}>
        {labels[status] || status}
      </Badge>
    );
  };

  // ────────────────────────────────────────────────────
  // Reschedule handler
  // ────────────────────────────────────────────────────
  const openReschedule = (appointment) => {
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
      const res = await axiosInstance.get(
        `/doctors/${doctorId}/available-slots?date=${date}&serviceId=${serviceId}`
      );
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
      await axiosInstance.put(`/appointments/${rescheduleId}/reschedule`, {
        newDate,
        newTime,
      });
      toast.success("Đổi lịch thành công");
      setShowReschedule(false);
      fetchAppointments();
    } catch (error) {
      const msg = error.response?.data?.message || "Không thể đổi lịch";
      toast.error(msg);
    } finally {
      setIsRescheduling(false);
    }
  };

  // ────────────────────────────────────────────────────
  // Cancel handler
  // ────────────────────────────────────────────────────
  const openCancel = (id) => {
    setCancelId(id);
    setCancelReason("");
    setShowCancel(true);
  };

  const handleCancel = async () => {
    setIsCancelling(true);
    try {
      await axiosInstance.delete(`/appointments/${cancelId}`, {
        data: { reason: cancelReason },
      });
      toast.success("Hủy lịch hẹn thành công");
      setShowCancel(false);
      fetchAppointments();
    } catch (error) {
      const msg = error.response?.data?.message || "Không thể hủy lịch hẹn";
      toast.error(msg);
    } finally {
      setIsCancelling(false);
    }
  };

  const minDate = new Date().toISOString().split("T")[0];
  const maxDate = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Lịch hẹn của tôi</h1>
          <p className="text-muted-foreground">Xem và quản lý các lịch hẹn của bạn</p>
        </div>
        <div className="flex gap-3">
          <Button asChild>
            <Link to="/patient/book">
              <Plus className="mr-2 h-4 w-4" />
              Đặt lịch mới
            </Link>
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Danh sách lịch hẹn
          </CardTitle>
          <CardDescription>
            Tổng cộng {filteredAppointments.length} lịch hẹn
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="mb-6 flex flex-col gap-4 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Tìm kiếm theo bác sĩ, dịch vụ..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filter} onValueChange={setFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <Filter className="mr-2 h-4 w-4" />
                <SelectValue placeholder="Lọc trạng thái" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả ({appointments.length})</SelectItem>
                <SelectItem value="pending">Chờ xác nhận</SelectItem>
                <SelectItem value="confirmed">Đã xác nhận</SelectItem>
                <SelectItem value="in_progress">Đang khám</SelectItem>
                <SelectItem value="completed">Hoàn thành</SelectItem>
                <SelectItem value="rescheduled">Đã đổi lịch</SelectItem>
                <SelectItem value="cancelled">Đã hủy</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Table */}
          <div className="rounded-md border">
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
                {filteredAppointments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                      Không tìm thấy lịch hẹn nào
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredAppointments.map((apt) => {
                    const doctorName = apt.doctorId?.userId?.fullName || apt.doctorId?.name || apt.doctorName || "—";
                    const serviceName = apt.serviceId?.name || apt.serviceName || "—";
                    const apptDate = getEffectiveDate(apt);
                    const apptTime = getEffectiveTime(apt);
                    const canModify = ["pending", "confirmed", "rescheduled"].includes(apt.status);

                    return (
                      <TableRow 
                        key={apt._id}
                        className="cursor-pointer hover:bg-muted/50"
                        onClick={() => {
                          setSelectedAppointment(apt);
                          setShowDetailDialog(true);
                        }}
                      >
                        <TableCell>
                          <div className="font-medium">BS. {doctorName}</div>
                        </TableCell>
                        <TableCell>{serviceName}</TableCell>
                        <TableCell>
                          <div>
                            <p>
                              {apptDate
                                ? new Date(apptDate).toLocaleDateString("vi-VN")
                                : "—"}
                            </p>
                            <p className="text-sm text-muted-foreground">{apptTime || "—"}</p>
                          </div>
                        </TableCell>
                        <TableCell>{getStatusBadge(apt.status)}</TableCell>
                        <TableCell>
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedAppointment(apt);
                                setShowDetailDialog(true);
                              }}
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
                                    openReschedule(apt);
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
                                    openCancel(apt._id);
                                  }}
                                  title="Hủy lịch"
                                >
                                  <XCircle className="h-4 w-4" />
                                </Button>
                              </>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Detail Dialog */}
      <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Chi tiết lịch hẹn</DialogTitle>
            <DialogDescription>Thông tin chi tiết về lịch hẹn của bạn</DialogDescription>
          </DialogHeader>
          {selectedAppointment && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Bác sĩ</p>
                  <p className="font-medium">
                    BS. {selectedAppointment.doctorId?.userId?.fullName || selectedAppointment.doctorId?.name || selectedAppointment.doctorName || "—"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Dịch vụ</p>
                  <p className="font-medium">
                    {selectedAppointment.serviceId?.name || selectedAppointment.serviceName || "—"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Ngày khám</p>
                  <p className="font-medium">
                    {getEffectiveDate(selectedAppointment)
                      ? new Date(getEffectiveDate(selectedAppointment)).toLocaleDateString("vi-VN")
                      : "—"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Giờ khám</p>
                  <p className="font-medium">
                    {getEffectiveTime(selectedAppointment) || "—"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Trạng thái</p>
                  {getStatusBadge(selectedAppointment.status)}
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Ngày đặt</p>
                  <p className="font-medium">
                    {new Date(selectedAppointment.createdAt).toLocaleDateString("vi-VN")}
                  </p>
                </div>
              </div>

              {(selectedAppointment.notes || selectedAppointment.note) && (
                <div>
                  <p className="text-sm text-muted-foreground">Ghi chú của bạn</p>
                  <p className="font-medium">
                    {selectedAppointment.notes || selectedAppointment.note}
                  </p>
                </div>
              )}

              {selectedAppointment.diagnosis && (
                <div className="rounded-md bg-blue-50 border border-blue-200 p-3 text-sm">
                  <span className="font-medium text-blue-900">Chẩn đoán từ bác sĩ: </span>
                  <span className="text-blue-700">{selectedAppointment.diagnosis}</span>
                </div>
              )}

              {selectedAppointment.cancelReason && (
                <div>
                  <p className="text-sm text-muted-foreground">Lý do hủy</p>
                  <p className="font-medium text-red-600">
                    {selectedAppointment.cancelReason}
                  </p>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDetailDialog(false)}>
              Đóng
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Reschedule Modal ── */}
      <Dialog open={showReschedule} onOpenChange={setShowReschedule}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Đổi lịch khám</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Chọn ngày mới</Label>
              <input
                type="date"
                value={newDate}
                min={minDate}
                max={maxDate}
                onChange={(e) => {
                  setNewDate(e.target.value);
                  fetchSlotsForReschedule(e.target.value);
                }}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            {newDate && (
              <div className="space-y-2">
                <Label>Chọn giờ mới</Label>
                {slotsLoading ? (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground py-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Đang tải khung giờ trống...
                  </div>
                ) : availableSlots.filter(s => s.available).length === 0 ? (
                  <p className="text-sm text-muted-foreground py-2">
                    Không có khung giờ trống vào ngày này. Vui lòng chọn ngày khác.
                  </p>
                ) : (
                  <div className="grid grid-cols-3 gap-2">
                    {availableSlots.map((slot) => (
                      <button
                        key={slot.time}
                        type="button"
                        disabled={!slot.available}
                        onClick={() => slot.available && setNewTime(slot.time)}
                        className={`rounded-md border px-3 py-2 text-sm font-medium transition-colors ${
                          !slot.available
                            ? "opacity-40 cursor-not-allowed line-through border-input bg-background"
                            : newTime === slot.time
                            ? "bg-primary text-primary-foreground border-primary"
                            : "border-input bg-background hover:bg-accent"
                        }`}
                      >
                        {slot.time}
                      </button>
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
            <Button
              onClick={handleReschedule}
              disabled={isRescheduling || !newDate || !newTime}
            >
              {isRescheduling && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Xác nhận đổi lịch
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Cancel Dialog ── */}
      <AlertDialog open={showCancel} onOpenChange={setShowCancel}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận hủy lịch hẹn</AlertDialogTitle>
            <AlertDialogDescription className="space-y-3">
              <p>Bạn có chắc chắn muốn hủy lịch hẹn này không? Hành động này không thể hoàn tác.</p>
              <input
                type="text"
                placeholder="Lý do hủy (tùy chọn)"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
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