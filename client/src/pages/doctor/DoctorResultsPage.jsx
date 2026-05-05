import { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import {
  Calendar,
  Clock,
  User,
  FileText,
  Loader2,
  CheckCircle,
  ClipboardList,
  Pencil,
  Trash2,
} from "lucide-react";
import axiosInstance from "@/services/axiosInstance";
import { usePageFocus } from "@/hooks/usePageFocus";
import { useRealtimeRefresh } from "@/hooks/useRealtimeEvent";
import { isAppointmentOverdue } from "@/utils/appointmentStatus";

// ── Status badge helper ──────────────────────────────────────────
const STATUS_MAP = {
  pending:     { label: "Chờ xác nhận", cls: "bg-yellow-50 text-yellow-700 border-yellow-200" },
  confirmed:   { label: "Đã xác nhận",  cls: "bg-blue-50 text-blue-700 border-blue-200" },
  rescheduled: { label: "Đổi lịch",     cls: "bg-purple-50 text-purple-700 border-purple-200" },
  in_progress: { label: "Đang khám",    cls: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  completed:   { label: "Hoàn thành",   cls: "bg-green-50 text-green-700 border-green-200" },
  cancelled:   { label: "Đã hủy",       cls: "bg-red-50 text-red-700 border-red-200" },
};

function StatusBadge({ status, appointment }) {
  if (appointment && isAppointmentOverdue(appointment))
    return <span className="badge-status-overdue">Quá hạn</span>;
  const MAP = {
    pending:     <span className="badge-status-pending">Chờ xác nhận</span>,
    confirmed:   <span className="badge-status-confirmed">Đã xác nhận</span>,
    rescheduled: <span className="badge-status-pending">Đổi lịch</span>,
    in_progress: <span className="badge-status-confirmed">Đang khám</span>,
    completed:   <span className="badge-status-completed">Hoàn thành</span>,
    cancelled:   <span className="badge-status-cancelled">Đã hủy</span>,
  };
  return MAP[status] ?? <span className="badge-status-pending">{status}</span>;
}

// ── Result Form Dialog ───────────────────────────────────────────
function ResultDialog({ appointment, open, onClose, onSaved }) {
  const [form, setForm] = useState({ diagnosis: "", treatment: "", prescription: "", note: "", nextDate: "" });
  const [submitting, setSubmitting] = useState(false);
  const [existingResult, setExistingResult] = useState(null);
  const [loadingResult, setLoadingResult] = useState(false);

  // Load kết quả hiện có (nếu đã nhập trước đó)
  useEffect(() => {
    if (!open || !appointment) return;
    setForm({ diagnosis: "", treatment: "", prescription: "", note: "", nextDate: "" });
    setExistingResult(null);
    setLoadingResult(true);

    axiosInstance.get(`/exam-results/appointment/${appointment._id}`)
      .then(res => {
        const r = res.data.data;
        if (r) {
          setExistingResult(r);
          setForm({
            diagnosis:    r.diagnosis || "",
            treatment:    r.treatment || "",
            prescription: r.prescription || "",
            note:         r.note || "",
            nextDate:     r.nextDate ? new Date(r.nextDate).toISOString().split("T")[0] : "",
          });
        }
      })
      .catch(() => { /* Chưa có kết quả — bình thường */ })
      .finally(() => setLoadingResult(false));
  }, [open, appointment]);

  const handleSubmit = async () => {
    if (!form.diagnosis.trim() || !form.treatment.trim()) {
      toast.error("Vui lòng nhập chẩn đoán và phương pháp điều trị");
      return;
    }
    setSubmitting(true);
    try {
      const payload = { ...form };
      if (!payload.nextDate) delete payload.nextDate;
      if (existingResult) {
        // Cập nhật kết quả đã có
        await axiosInstance.put(`/exam-results/${existingResult._id}`, payload);
        toast.success("Cập nhật kết quả khám thành công!");
      } else {
        // Tạo mới
        await axiosInstance.post("/exam-results", {
          appointmentId: appointment._id,
          ...payload,
        });
        toast.success("Lưu kết quả khám thành công!");
      }
      onSaved?.();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || "Lưu kết quả thất bại");
    } finally {
      setSubmitting(false);
    }
  };

  const patientName =
    appointment?.patientId?.fullName || appointment?.patientName || "Bệnh nhân";
  const serviceName =
    appointment?.serviceId?.name || appointment?.serviceName || "Dịch vụ";

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            {existingResult ? "Cập nhật kết quả khám" : "Nhập kết quả khám"}
          </DialogTitle>
          <DialogDescription>
            Bệnh nhân: <strong>{patientName}</strong> — Dịch vụ: {serviceName}
          </DialogDescription>
        </DialogHeader>

        {loadingResult ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : (
          <div className="space-y-4 pt-2">
            {existingResult && (
              <div className="flex items-center gap-2 rounded-xl bg-green-50 border border-green-200 px-3 py-2 text-sm text-green-700">
                <CheckCircle className="h-4 w-4 shrink-0" />
                Đã có kết quả — bạn đang chỉnh sửa
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="res-diagnosis">Chẩn đoán <span className="text-destructive">*</span></Label>
              <input id="res-diagnosis" type="text" value={form.diagnosis}
                onChange={(e) => setForm({ ...form, diagnosis: e.target.value })}
                placeholder="Nhập chẩn đoán bệnh" className="field-input" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="res-treatment">Phương pháp điều trị <span className="text-destructive">*</span></Label>
              <textarea id="res-treatment" value={form.treatment} rows={3}
                onChange={(e) => setForm({ ...form, treatment: e.target.value })}
                placeholder="Mô tả phương pháp điều trị" className="field-input resize-none" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="res-prescription">Đơn thuốc</Label>
              <textarea id="res-prescription" value={form.prescription} rows={3}
                onChange={(e) => setForm({ ...form, prescription: e.target.value })}
                placeholder="Kê đơn thuốc (tên thuốc, liều lượng, cách dùng)" className="field-input resize-none" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="res-note">Ghi chú / Lời dặn bệnh nhân</Label>
              <textarea id="res-note" value={form.note} rows={2}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                placeholder="Ghi chú thêm hoặc lời dặn cho bệnh nhân" className="field-input resize-none" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="res-nextdate">Ngày tái khám đề nghị</Label>
              <input id="res-nextdate" type="date" value={form.nextDate}
                min={new Date(Date.now() + 86400000).toISOString().split("T")[0]}
                onChange={(e) => setForm({ ...form, nextDate: e.target.value })}
                className="field-input" />
              <p className="text-xs text-muted-foreground">Nếu điền, bệnh nhân sẽ nhận thông báo và email nhắc nhở tái khám.</p>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={onClose} disabled={submitting} className="btn-ghost">Hủy</button>
              <button type="button" onClick={handleSubmit} disabled={submitting} className="btn-primary">
                {submitting
                  ? <><Loader2 className="h-4 w-4 animate-spin" />Đang lưu...</>
                  : <><CheckCircle className="h-4 w-4" />{existingResult ? "Cập nhật" : "Lưu kết quả"}</>}
              </button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

// ── Main Page ────────────────────────────────────────────────────
export default function DoctorResultsPage() {
  const refreshKey = useRealtimeRefresh(["appointment:changed", "exam-result:changed"]);
  const [searchParams, setSearchParams] = useSearchParams();
  const [appointments, setAppointments] = useState([]);
  const [overdueAppointmentsCount, setOverdueAppointmentsCount] = useState(0);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [openDialogId, setOpenDialogId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  
  // Initialize tab from URL or default to pending
  const initialTab = searchParams.get("tab") || "pending";
  const [activeTab, setActiveTab] = useState(initialTab);

  // Sync state back to URL when tab changes
  const handleTabChange = (value) => {
    setActiveTab(value);
    setSearchParams(prev => {
      prev.set("tab", value);
      return prev;
    });
  };

  // Auto-open dialog if openId is in URL
  useEffect(() => {
    const openId = searchParams.get("openId");
    if (openId) {
      setOpenDialogId(openId);
      setSearchParams(prev => {
        prev.delete("openId");
        return prev;
      });
    }
  }, [searchParams, setSearchParams]);

  // ── Fetch appointments cần nhập kết quả ──────────────────────
  const fetchAppointments = useCallback(async () => {
    try {
      // Lấy tất cả lịch hẹn (không lọc status) rồi filter phía client
      const res = await axiosInstance.get("/appointments");
      const all = res.data.data || [];
      // Chỉ hiện những lịch hẹn chưa huỷ
      const active = all.filter(a =>
        ["pending", "confirmed", "rescheduled", "in_progress"].includes(a.status)
      );
      setOverdueAppointmentsCount(active.filter((item) => isAppointmentOverdue(item)).length);
      setAppointments(active.filter((item) => !isAppointmentOverdue(item)));
    } catch (err) {
      console.error(err);
      toast.error("Không thể tải danh sách lịch hẹn");
    } finally {
      setLoading(false);
    }
  }, []);

  // ── Fetch lịch sử kết quả đã nhập ────────────────────────────
  const fetchHistory = useCallback(async () => {
    setLoadingHistory(true);
    try {
      const res = await axiosInstance.get("/appointments?status=completed");
      setHistory(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    fetchAppointments();
    fetchHistory();
  }, [fetchAppointments, fetchHistory, refreshKey]);

  // Refetch khi quay lại tab
  usePageFocus(useCallback(() => {
    fetchAppointments();
    fetchHistory();
  }, [fetchAppointments, fetchHistory]));

  const handleSaved = () => {
    fetchAppointments();
    fetchHistory();
    // Chuyển sang tab Đã hoàn thành
    handleTabChange("history");
  };

  const handleDeleteResult = async (appointment) => {
    if (!appointment?._id) return;
    const confirmed = window.confirm("Bạn có chắc muốn xoá kết quả khám này? Lịch hẹn sẽ quay lại trạng thái Đang khám để nhập lại kết quả.");
    if (!confirmed) return;

    setDeletingId(appointment._id);
    try {
      const resultRes = await axiosInstance.get(`/exam-results/appointment/${appointment._id}`);
      const resultId = resultRes.data.data?._id;
      if (!resultId) {
        toast.error("Không tìm thấy kết quả khám để xoá");
        return;
      }
      await axiosInstance.delete(`/exam-results/${resultId}`);
      toast.success("Đã xoá kết quả khám");
      if (openDialogId === appointment._id) setOpenDialogId(null);
      fetchAppointments();
      fetchHistory();
      handleTabChange("pending");
    } catch (err) {
      toast.error(err.response?.data?.message || "Xoá kết quả khám thất bại");
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="page-heading">
          <div className="space-y-2"><div className="skeleton h-4 w-28" /><div className="skeleton h-8 w-48" /><div className="skeleton h-4 w-80" /></div>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {[1,2,3].map(i=><div key={i} className="skeleton h-20 rounded-2xl" />)}
        </div>
        <div className="skeleton h-10 w-64 rounded-xl" />
        <div className="grid gap-4">
          {[1,2,3].map(i=>(
            <div key={i} className="soft-card p-5 space-y-3">
              <div className="flex items-start justify-between">
                <div className="space-y-1.5"><div className="skeleton h-5 w-40" /><div className="skeleton h-4 w-28" /></div>
                <div className="skeleton h-5 w-20 rounded-full" />
              </div>
              <div className="flex gap-4">
                <div className="skeleton h-4 w-32" /><div className="skeleton h-4 w-20" />
              </div>
              <div className="skeleton h-9 w-32 rounded-xl" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="page-heading">
        <div>
          <p className="text-sm font-medium text-primary">Hồ sơ điều trị</p>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Kết quả khám bệnh</h1>
          <p className="mt-1 text-muted-foreground">
            Nhập chẩn đoán, phương pháp điều trị, đơn thuốc và lịch tái khám cho từng lịch hẹn.
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="stat-card">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-muted-foreground">Chờ nhập</p>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
                <ClipboardList className="h-4 w-4 text-primary" />
              </div>
            </div>
            <div className="mt-2 text-2xl font-bold text-primary">{appointments.length}</div>
            <p className="mt-0.5 text-xs text-muted-foreground">lịch cần cập nhật kết quả</p>
          </CardContent>
        </Card>
        <Card className="stat-card">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-muted-foreground">Đã hoàn thành</p>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-50">
                <CheckCircle className="h-4 w-4 text-green-600" />
              </div>
            </div>
            <div className="mt-2 text-2xl font-bold text-green-600">{history.length}</div>
            <p className="mt-0.5 text-xs text-muted-foreground">lịch đã hoàn tất</p>
          </CardContent>
        </Card>
        <Card className="stat-card">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-muted-foreground">Quá hạn</p>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50">
                <Clock className="h-4 w-4 text-orange-600" />
              </div>
            </div>
            <div className="mt-2 text-2xl font-bold text-orange-600">{overdueAppointmentsCount}</div>
            <p className="mt-0.5 text-xs text-muted-foreground">cần kiểm tra lại</p>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-4">
        <TabsList className="grid w-full grid-cols-2 sm:w-auto">
          <TabsTrigger value="pending" className="gap-2">
            <ClipboardList className="h-4 w-4" />
            Chờ nhập kết quả
            {appointments.length > 0 && (
              <span className="ml-1 rounded-full bg-primary/10 text-primary px-1.5 py-0.5 text-xs font-bold">
                {appointments.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="history" className="gap-2">
            <CheckCircle className="h-4 w-4" />
            Đã hoàn thành
            {history.length > 0 && (
              <span className="ml-1 rounded-full bg-green-100 text-green-700 px-1.5 py-0.5 text-xs font-bold">
                {history.length}
              </span>
            )}
          </TabsTrigger>
        </TabsList>

        {/* ── Tab: Chờ nhập kết quả ── */}
        <TabsContent value="pending" className="mt-0">
          {appointments.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <ClipboardList className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-lg font-medium">Không có lịch hẹn cần xử lý</p>
                <p className="text-muted-foreground text-sm mt-1">
                  Chỉ hiển thị lịch chưa quá hạn cần nhập kết quả khám
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {appointments.map((appt) => {
                const patientName =
                  appt.patientId?.fullName || appt.patientName || "Bệnh nhân";
                const serviceName =
                  appt.serviceId?.name || appt.serviceName || "Dịch vụ";
                const apptDate = appt.appointmentDate || appt.date;
                const apptTime = appt.startTime || appt.timeSlot || "";

                return (
                  <Card key={appt._id} className="soft-card">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-lg flex items-center gap-2">
                            <User className="h-5 w-5 text-muted-foreground" />
                            {patientName}
                          </CardTitle>
                          <CardDescription>{serviceName}</CardDescription>
                        </div>
                        <StatusBadge status={appt.status} appointment={appt} />
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-4 text-sm mb-4">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span>
                            {apptDate
                              ? new Date(apptDate).toLocaleDateString("vi-VN", {
                                  weekday: "short", day: "2-digit",
                                  month: "2-digit", year: "numeric",
                                })
                              : "—"}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <span>{apptTime || "—"}</span>
                        </div>
                      </div>

                      {(appt.notes || appt.note) && (
                        <p className="text-sm text-muted-foreground mb-4 italic">
                          Ghi chú BN: {appt.notes || appt.note}
                        </p>
                      )}

                      <Button onClick={() => setOpenDialogId(appt._id)}>
                        <Pencil className="mr-2 h-4 w-4" />
                        Nhập kết quả
                      </Button>

                      {/* Dialog per appointment — tránh state collision */}
                      <ResultDialog
                        appointment={appt}
                        open={openDialogId === appt._id}
                        onClose={() => setOpenDialogId(null)}
                        onSaved={handleSaved}
                      />
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* ── Tab: Đã hoàn thành ── */}
        <TabsContent value="history" className="mt-0">
          {loadingHistory ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : history.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <CheckCircle className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-lg font-medium">Chưa có lịch hẹn hoàn thành</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {history.map((appt) => {
                const patientName =
                  appt.patientId?.fullName || appt.patientName || "Bệnh nhân";
                const serviceName =
                  appt.serviceId?.name || appt.serviceName || "Dịch vụ";
                const apptDate = appt.appointmentDate || appt.date;

                return (
                  <Card key={appt._id} className="soft-card opacity-95">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-lg flex items-center gap-2">
                            <User className="h-5 w-5 text-muted-foreground" />
                            {patientName}
                          </CardTitle>
                          <CardDescription>{serviceName}</CardDescription>
                        </div>
                        <StatusBadge status="completed" />
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                        <Calendar className="h-4 w-4" />
                        <span>
                          {apptDate
                            ? new Date(apptDate).toLocaleDateString("vi-VN")
                            : "—"}
                        </span>
                      </div>

                      {appt.diagnosis && (
                        <div className="rounded-md bg-green-50 border border-green-200 p-3 text-sm">
                          <p className="font-medium text-green-900 mb-1">Chẩn đoán:</p>
                          <p className="text-green-700">{appt.diagnosis}</p>
                        </div>
                      )}

                      <div className="mt-3 flex flex-wrap gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setOpenDialogId(appt._id)}
                        >
                          <Pencil className="mr-2 h-3 w-3" />
                          Sửa
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                          onClick={() => handleDeleteResult(appt)}
                          disabled={deletingId === appt._id}
                        >
                          {deletingId === appt._id ? (
                            <Loader2 className="mr-2 h-3 w-3 animate-spin" />
                          ) : (
                            <Trash2 className="mr-2 h-3 w-3" />
                          )}
                          Xoá
                        </Button>
                      </div>

                      <ResultDialog
                        appointment={appt}
                        open={openDialogId === appt._id}
                        onClose={() => setOpenDialogId(null)}
                        onSaved={handleSaved}
                      />
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
