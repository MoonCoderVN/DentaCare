import { useEffect, useState, useCallback } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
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
} from "lucide-react";
import axiosInstance from "@/services/axiosInstance";
import { usePageFocus } from "@/hooks/usePageFocus";

// ── Status badge helper ──────────────────────────────────────────
const STATUS_MAP = {
  pending:     { label: "Chờ xác nhận", cls: "bg-yellow-50 text-yellow-700 border-yellow-200" },
  confirmed:   { label: "Đã xác nhận",  cls: "bg-blue-50 text-blue-700 border-blue-200" },
  rescheduled: { label: "Đổi lịch",     cls: "bg-purple-50 text-purple-700 border-purple-200" },
  in_progress: { label: "Đang khám",    cls: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  completed:   { label: "Hoàn thành",   cls: "bg-green-50 text-green-700 border-green-200" },
  cancelled:   { label: "Đã hủy",       cls: "bg-red-50 text-red-700 border-red-200" },
};

function StatusBadge({ status }) {
  const s = STATUS_MAP[status] || { label: status, cls: "" };
  return <Badge variant="outline" className={s.cls}>{s.label}</Badge>;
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
              <div className="flex items-center gap-2 rounded-lg bg-green-50 border border-green-200 px-3 py-2 text-sm text-green-700">
                <CheckCircle className="h-4 w-4 shrink-0" />
                Đã có kết quả — bạn đang chỉnh sửa
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="res-diagnosis">Chẩn đoán <span className="text-destructive">*</span></Label>
              <Input
                id="res-diagnosis"
                value={form.diagnosis}
                onChange={(e) => setForm({ ...form, diagnosis: e.target.value })}
                placeholder="Nhập chẩn đoán bệnh"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="res-treatment">Phương pháp điều trị <span className="text-destructive">*</span></Label>
              <Textarea
                id="res-treatment"
                value={form.treatment}
                onChange={(e) => setForm({ ...form, treatment: e.target.value })}
                placeholder="Mô tả phương pháp điều trị"
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="res-prescription">Đơn thuốc</Label>
              <Textarea
                id="res-prescription"
                value={form.prescription}
                onChange={(e) => setForm({ ...form, prescription: e.target.value })}
                placeholder="Kê đơn thuốc (tên thuốc, liều lượng, cách dùng)"
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="res-note">Ghi chú / Lời dặn bệnh nhân</Label>
              <Textarea
                id="res-note"
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                placeholder="Ghi chú thêm hoặc lời dặn cho bệnh nhân"
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="res-nextdate">Ngày tái khám đề nghị</Label>
              <Input
                id="res-nextdate"
                type="date"
                value={form.nextDate}
                min={new Date(Date.now() + 86400000).toISOString().split("T")[0]}
                onChange={(e) => setForm({ ...form, nextDate: e.target.value })}
              />
              <p className="text-xs text-muted-foreground">
                Nếu điền, bệnh nhân sẽ nhận thông báo và email nhắc nhở tái khám.
              </p>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" onClick={onClose} disabled={submitting}>
                Hủy
              </Button>
              <Button onClick={handleSubmit} disabled={submitting}>
                {submitting ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Đang lưu...</>
                ) : (
                  <><CheckCircle className="mr-2 h-4 w-4" />{existingResult ? "Cập nhật" : "Lưu kết quả"}</>
                )}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

// ── Main Page ────────────────────────────────────────────────────
export default function DoctorResultsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [appointments, setAppointments] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [openDialogId, setOpenDialogId] = useState(null);
  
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
      setAppointments(active);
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
  }, [fetchAppointments, fetchHistory]);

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

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Kết quả khám bệnh</h1>
        <p className="text-muted-foreground">
          Nhập chẩn đoán, kết quả điều trị và ghi chú cho từng lịch hẹn
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <TabsList>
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
        <TabsContent value="pending" className="mt-4">
          {appointments.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <ClipboardList className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-lg font-medium">Không có lịch hẹn cần xử lý</p>
                <p className="text-muted-foreground text-sm mt-1">
                  Các lịch hẹn đang chờ hoặc đã xác nhận sẽ xuất hiện ở đây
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
                  <Card key={appt._id}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-lg flex items-center gap-2">
                            <User className="h-5 w-5 text-muted-foreground" />
                            {patientName}
                          </CardTitle>
                          <CardDescription>{serviceName}</CardDescription>
                        </div>
                        <StatusBadge status={appt.status} />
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
                        Nhập / cập nhật kết quả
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
        <TabsContent value="history" className="mt-4">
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
                  <Card key={appt._id} className="opacity-90">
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

                      <Button
                        variant="outline"
                        size="sm"
                        className="mt-3"
                        onClick={() => setOpenDialogId(appt._id)}
                      >
                        <Pencil className="mr-2 h-3 w-3" />
                        Xem / chỉnh sửa kết quả
                      </Button>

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