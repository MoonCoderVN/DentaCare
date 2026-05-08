import { useEffect, useState, useCallback } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { Filter, CheckCircle, XCircle, Eye, Calendar, Loader2, LogIn, ClipboardCheck, Edit2, Clock, AlertCircle, RefreshCw } from "lucide-react";
import { AdminPageHeader, AdminStatCard, AdminToolbar, AdminSearchBox, AdminLoadingState } from "@/components/admin/AdminUI";
import axiosInstance from "@/services/axiosInstance";
import { toast } from "sonner";
import { usePageFocus } from "@/hooks/usePageFocus";
import { useRealtimeRefresh } from "@/hooks/useRealtimeEvent";
import { isAppointmentOverdue } from "@/utils/appointmentStatus";

const normalizeAppointmentsResponse = (payload) => {
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.appointments)) return payload.appointments;
  if (Array.isArray(payload)) return payload;
  return null;
};

const getAppointmentFetchMessage = (error) =>
  error?.response?.data?.message || error?.message || "Không thể tải danh sách lịch hẹn";

export default function AdminAppointmentsPage() {
  const refreshKey = useRealtimeRefresh(["appointment:changed"]);
  const [allAppointments, setAllAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);

  const [showRescheduleDialog, setShowRescheduleDialog] = useState(false);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState("");
  const [availableSlots, setAvailableSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);

  const fetchAppointments = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setFetchError("");
    try {
      let res;
      try {
        res = await axiosInstance.get("/appointments/all");
      } catch (primaryError) {
        const status = primaryError.response?.status;
        if (![403, 404].includes(status)) throw primaryError;
        res = await axiosInstance.get("/appointments");
      }

      const list = normalizeAppointmentsResponse(res.data);
      if (!Array.isArray(list)) {
        throw new Error("API trả về dữ liệu lịch hẹn không đúng định dạng");
      }
      setAllAppointments(list);
    } catch (error) {
      console.error("Error fetching appointments:", error);
      const message = getAppointmentFetchMessage(error);
      setFetchError(message);
      if (!silent) toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAppointments();
    const interval = setInterval(() => fetchAppointments(true), 60_000);
    return () => clearInterval(interval);
  }, [fetchAppointments, refreshKey]);

  usePageFocus(useCallback(() => fetchAppointments(true), [fetchAppointments]));

  // Client-side filter
  const filteredAppointments = allAppointments.filter((apt) => {
    const term = searchTerm.toLowerCase();
    const patientName = apt.patientId?.fullName || apt.patientName || "";
    const doctorName = apt.doctorId?.userId?.fullName || apt.doctorName || "";
    const serviceName = apt.serviceId?.name || apt.serviceName || "";
    const phone = apt.patientId?.phone || apt.patientPhone || "";

    const matchesSearch =
      patientName.toLowerCase().includes(term) ||
      doctorName.toLowerCase().includes(term) ||
      serviceName.toLowerCase().includes(term) ||
      phone.includes(searchTerm);

    const matchesStatus = statusFilter === "all" || apt.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const confirmAppointment = async (id) => {
    setActionLoading(id);
    try {
      await axiosInstance.patch(`/appointments/${id}/confirm`);
      toast.success("Đã xác nhận lịch hẹn");
      fetchAppointments();
    } catch (error) {
      toast.error("Lỗi khi xác nhận lịch hẹn");
    } finally {
      setActionLoading(null);
    }
  };

  const fetchSlotsForReschedule = async (dateStr, doctorId, serviceId) => {
    if (!dateStr || !doctorId) return;
    setSlotsLoading(true);
    try {
      const res = await axiosInstance.get(
        `/doctors/${doctorId}/available-slots?date=${dateStr}&serviceId=${serviceId || ""}`
      );
      setAvailableSlots(res.data.data?.slots || []);
      setNewTime("");
    } catch (error) {
      console.error("Lỗi khi tải khung giờ:", error);
      toast.error("Không thể tải khung giờ");
      setAvailableSlots([]);
    } finally {
      setSlotsLoading(false);
    }
  };

  const openReschedule = (apt) => {
    setRescheduleTarget(apt);
    setNewDate("");
    setNewTime("");
    setAvailableSlots([]);
    setShowRescheduleDialog(true);
  };

  const handleReschedule = async () => {
    if (!rescheduleTarget || !newDate || !newTime) return;
    setActionLoading(rescheduleTarget._id);
    try {
      await axiosInstance.put(`/appointments/${rescheduleTarget._id}/reschedule`, {
        newDate,
        newTime,
      });
      toast.success("Dời lịch thành công");
      setShowRescheduleDialog(false);
      fetchAppointments();
    } catch (error) {
      const msg = error.response?.data?.message || "Lỗi khi dời lịch";
      toast.error(msg);
    } finally {
      setActionLoading(null);
    }
  };

  const checkInAppointment = async (id) => {
    setActionLoading(id);
    try {
      await axiosInstance.patch(`/appointments/${id}/checkin`);
      toast.success("Đã check-in bệnh nhân — đang khám");
      fetchAppointments();
    } catch (error) {
      toast.error(error.response?.data?.message || "Lỗi khi check-in");
    } finally {
      setActionLoading(null);
    }
  };

  const completeAppointment = async (id) => {
    setActionLoading(id);
    try {
      await axiosInstance.patch(`/appointments/${id}/complete`);
      toast.success("Đã hoàn thành lịch hẹn");
      fetchAppointments();
    } catch (error) {
      toast.error(error.response?.data?.message || "Lỗi khi cập nhật trạng thái");
    } finally {
      setActionLoading(null);
    }
  };

  const cancelAppointment = async (id) => {
    setActionLoading(id);
    try {
      await axiosInstance.delete(`/appointments/${id}`, {
        data: { reason: "Admin hủy lịch" },
      });
      toast.success("Đã hủy lịch hẹn");
      fetchAppointments();
    } catch (error) {
      const msg = error.response?.data?.message || "Lỗi khi hủy lịch hẹn";
      toast.error(msg);
    } finally {
      setActionLoading(null);
      setShowCancelDialog(false);
      setCancelTarget(null);
    }
  };

  const getStatusLabel = (status) => {
    const labels = {
      pending: "Chờ xác nhận",
      confirmed: "Đã xác nhận",
      in_progress: "Đang khám",
      completed: "Hoàn thành",
      cancelled: "Đã hủy",
      rescheduled: "Đổi lịch",
    };
    return labels[status] || status;
  };

  const getStatusBadge = (status, appointment) => {
    if (appointment && isAppointmentOverdue(appointment))
      return <span className="badge-status-overdue">Quá hạn</span>;
    const MAP = {
      pending:     <span className="badge-status-pending">Chờ xác nhận</span>,
      confirmed:   <span className="badge-status-confirmed">Đã xác nhận</span>,
      in_progress: <span className="badge-status-confirmed">Đang khám</span>,
      completed:   <span className="badge-status-completed">Hoàn thành</span>,
      cancelled:   <span className="badge-status-cancelled">Đã hủy</span>,
      rescheduled: <span className="badge-status-pending">Đổi lịch</span>,
    };
    return MAP[status] ?? <span className="badge-status-pending">{getStatusLabel(status)}</span>;
  };

  if (loading) {
    return <AdminLoadingState label="Đang tải lịch hẹn..." />;
  }

  const appointmentStats = {
    pending: allAppointments.filter((apt) => apt.status === "pending" || apt.status === "rescheduled").length,
    confirmed: allAppointments.filter((apt) => apt.status === "confirmed").length,
    overdue: allAppointments.filter(isAppointmentOverdue).length,
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Điều phối khám bệnh"
        title="Lịch hẹn"
        description="Theo dõi, xác nhận, dời lịch và xử lý toàn bộ lịch hẹn trong hệ thống."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <AdminStatCard title="Chờ xử lý" value={appointmentStats.pending} icon={Clock} color="text-amber-600" tone="bg-amber-50" />
        <AdminStatCard title="Đã xác nhận" value={appointmentStats.confirmed} icon={CheckCircle} color="text-blue-600" tone="bg-blue-50" />
        <AdminStatCard title="Quá hạn" value={appointmentStats.overdue} icon={AlertCircle} color="text-orange-600" tone="bg-orange-50" />
      </div>

      <Card className="soft-card">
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
          {fetchError && (
            <div className="mb-5 flex flex-col gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive sm:flex-row sm:items-center sm:justify-between">
              <span>{fetchError}</span>
              <Button variant="outline" size="sm" onClick={() => fetchAppointments()} disabled={loading}>
                <RefreshCw className="mr-2 h-4 w-4" />
                Thử lại
              </Button>
            </div>
          )}

          {/* Filters */}
          <AdminToolbar className="mb-7">
            <AdminSearchBox
              placeholder="Tìm kiếm theo tên, SĐT, dịch vụ..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <Filter className="mr-2 h-4 w-4" />
                <SelectValue placeholder="Lọc trạng thái" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả</SelectItem>
                <SelectItem value="pending">Chờ xác nhận</SelectItem>
                <SelectItem value="rescheduled">Đổi lịch</SelectItem>
                <SelectItem value="confirmed">Đã xác nhận</SelectItem>
                <SelectItem value="in_progress">Đang khám</SelectItem>
                <SelectItem value="completed">Hoàn thành</SelectItem>
                <SelectItem value="cancelled">Đã hủy</SelectItem>
              </SelectContent>
            </Select>
          </AdminToolbar>

          {/* Table */}
          <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Bệnh nhân</TableHead>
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
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      Không tìm thấy lịch hẹn nào
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredAppointments.map((apt) => {
                    // Task 11: dùng đúng field names từ populated response
                    const patientName = apt.patientId?.fullName || "—";
                    const patientPhone = apt.patientId?.phone || "—";
                    const doctorName = apt.doctorId?.userId?.fullName || "—";
                    const serviceName = apt.serviceId?.name || "—";
                    const apptDate = apt.appointmentDate || apt.date;
                    const overdue = isAppointmentOverdue(apt);
                    const apptTime = apt.startTime || apt.timeSlot || "—";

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
                          <div>
                            <p className="font-medium">{patientName}</p>
                            <p className="text-sm text-muted-foreground">{patientPhone}</p>
                          </div>
                        </TableCell>
                        <TableCell>BS. {doctorName}</TableCell>
                        <TableCell>{serviceName}</TableCell>
                        <TableCell>
                          <div>
                            <p>
                              {apptDate
                                ? new Date(apptDate).toLocaleDateString("vi-VN")
                                : "—"}
                            </p>
                            <p className="text-sm text-muted-foreground">{apptTime}</p>
                          </div>
                        </TableCell>
                        <TableCell>{getStatusBadge(apt.status, apt)}</TableCell>
                        <TableCell>
                          <div className="flex justify-end gap-2">
                            {/* View detail (already triggered by row click, but keep button for accessibility) */}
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

                            {/* Reschedule (pending or confirmed) */}
                            {["pending", "confirmed"].includes(apt.status) && !overdue && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-orange-600 hover:text-orange-700"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openReschedule(apt);
                                }}
                                disabled={actionLoading === apt._id}
                                title="Dời lịch"
                              >
                                {actionLoading === apt._id ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <Edit2 className="h-4 w-4" />
                                )}
                              </Button>
                            )}

                            {/* Confirm (pending or rescheduled) */}
                            {["pending", "rescheduled"].includes(apt.status) && !overdue && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-green-600 hover:text-green-700"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  confirmAppointment(apt._id);
                                }}
                                disabled={actionLoading === apt._id}
                                title={apt.status === "rescheduled" ? "Xác nhận lịch đổi" : "Xác nhận lịch hẹn"}
                              >
                                {actionLoading === apt._id ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <CheckCircle className="h-4 w-4" />
                                )}
                              </Button>
                            )}

                            {/* Cancel (pending, rescheduled or confirmed) */}
                            {["pending", "rescheduled", "confirmed"].includes(apt.status) && !overdue && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-red-600 hover:text-red-700"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setCancelTarget(apt._id);
                                  setShowCancelDialog(true);
                                }}
                                disabled={actionLoading === apt._id}
                              >
                                <XCircle className="h-4 w-4" />
                              </Button>
                            )}

                            {/* Check-in: bệnh nhân đến quầy — confirmed → in_progress */}
                            {apt.status === "confirmed" && !overdue && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-indigo-600 hover:text-indigo-700"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  checkInAppointment(apt._id);
                                }}
                                disabled={actionLoading === apt._id}
                                title="Check-in bệnh nhân"
                              >
                                {actionLoading === apt._id ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <LogIn className="h-4 w-4" />
                                )}
                              </Button>
                            )}

                            {/* Complete: kết thúc khám — in_progress → completed */}
                            {apt.status === "in_progress" && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-green-600 hover:text-green-700"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  completeAppointment(apt._id);
                                }}
                                disabled={actionLoading === apt._id}
                                title="Hoàn thành khám"
                              >
                                {actionLoading === apt._id ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <ClipboardCheck className="h-4 w-4" />
                                )}
                              </Button>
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
            <DialogDescription>Thông tin chi tiết về lịch hẹn</DialogDescription>
          </DialogHeader>
          {selectedAppointment && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Bệnh nhân</p>
                  <p className="font-medium">
                    {selectedAppointment.patientId?.fullName || "—"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Số điện thoại</p>
                  <p className="font-medium">
                    {selectedAppointment.patientId?.phone || "—"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Bác sĩ</p>
                  <p className="font-medium">
                    BS. {selectedAppointment.doctorId?.userId?.fullName || "—"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Dịch vụ</p>
                  <p className="font-medium">
                    {selectedAppointment.serviceId?.name || "—"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Ngày khám</p>
                  <p className="font-medium">
                    {selectedAppointment.appointmentDate || selectedAppointment.date
                      ? new Date(
                          selectedAppointment.appointmentDate || selectedAppointment.date
                        ).toLocaleDateString("vi-VN")
                      : "—"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Giờ khám</p>
                  <p className="font-medium">
                    {selectedAppointment.startTime || selectedAppointment.timeSlot || "—"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Trạng thái</p>
                  {getStatusBadge(selectedAppointment.status, selectedAppointment)}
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
                  <p className="text-sm text-muted-foreground">Ghi chú</p>
                  <p className="font-medium">
                    {selectedAppointment.notes || selectedAppointment.note}
                  </p>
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

      {/* Cancel Confirmation Dialog */}
      <AlertDialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận hủy lịch hẹn?</AlertDialogTitle>
            <AlertDialogDescription>
              Hành động này không thể hoàn tác. Bệnh nhân sẽ nhận được thông báo hủy lịch.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setCancelTarget(null)}>
              Không
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              onClick={() => cancelAppointment(cancelTarget)}
            >
              {actionLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Hủy lịch
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Reschedule Dialog */}
      <Dialog open={showRescheduleDialog} onOpenChange={setShowRescheduleDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Dời lịch hẹn</DialogTitle>
            <DialogDescription>
              Thay đổi ngày và giờ khám mới cho bệnh nhân.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Chọn ngày mới</Label>
              <input
                type="date"
                value={newDate}
                min={new Date().toISOString().split("T")[0]}
                onChange={(e) => {
                  setNewDate(e.target.value);
                  const docId = rescheduleTarget?.doctorId?._id || rescheduleTarget?.doctorId;
                  const svcId = rescheduleTarget?.serviceId?._id || rescheduleTarget?.serviceId;
                  fetchSlotsForReschedule(e.target.value, docId, svcId);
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
                    Đang tải khung giờ...
                  </div>
                ) : availableSlots.filter((s) => s.available).length === 0 ? (
                  <p className="text-sm text-muted-foreground py-2">
                    Bác sĩ không có giờ trống vào ngày này. Vui lòng chọn ngày khác.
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
            <Button variant="outline" onClick={() => setShowRescheduleDialog(false)}>
              Hủy
            </Button>
            <Button
              onClick={handleReschedule}
              disabled={actionLoading === rescheduleTarget?._id || !newDate || !newTime}
            >
              {actionLoading === rescheduleTarget?._id && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Xác nhận dời lịch
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
