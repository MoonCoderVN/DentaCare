import { useEffect, useState, useMemo } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Users,
  Search,
  Phone,
  Mail,
  Calendar,
  FileText,
  Loader2,
  CheckCircle,
  Pencil,
  ClipboardList,
  User,
} from "lucide-react";
import axiosInstance from "@/services/axiosInstance";
import { toast } from "sonner";
import { getAvatarUrl } from "@/utils/getAvatarUrl";

// ── Status helpers ───────────────────────────────────────────────
const STATUS_LABELS = {
  pending: "Chờ xác nhận",
  confirmed: "Đã xác nhận",
  rescheduled: "Đổi lịch",
  completed: "Hoàn thành",
  cancelled: "Đã hủy",
};

function ApptBadge({ status }) {
  const colorMap = {
    pending:     "bg-yellow-50 text-yellow-700 border-yellow-200",
    confirmed:   "bg-blue-50 text-blue-700 border-blue-200",
    rescheduled: "bg-purple-50 text-purple-700 border-purple-200",
    completed:   "bg-green-50 text-green-700 border-green-200",
    cancelled:   "bg-red-50 text-red-700 border-red-200",
  };
  return (
    <Badge variant="outline" className={colorMap[status] || ""}>
      {STATUS_LABELS[status] || status}
    </Badge>
  );
}

// ── Patient detail Dialog ─────────────────────────────────────────
function PatientDetailDialog({ patient, open, onClose }) {
  const [tab, setTab] = useState("history");
  const [records, setRecords] = useState([]);
  const [patientAppts, setPatientAppts] = useState([]);
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [loadingAppts, setLoadingAppts] = useState(false);

  // Form nhập kết quả mới
  const [selectedApptId, setSelectedApptId] = useState("");
  const [noteForm, setNoteForm] = useState({
    diagnosis: "",
    treatment: "",
    prescription: "",
    note: "",
    nextDate: "",
  });
  const [submitting, setSubmitting] = useState(false);

  // Fetch khi mở dialog
  useEffect(() => {
    if (!open || !patient) return;
    setTab("history");
    setNoteForm({ diagnosis: "", treatment: "", prescription: "", note: "", nextDate: "" });
    setSelectedApptId("");

    // Fetch lịch sử kết quả
    setLoadingRecords(true);
    axiosInstance
      .get(`/exam-results/by-patient?patientId=${patient._id}`)
      .then((res) => setRecords(res.data.data || []))
      .catch(() => setRecords([]))
      .finally(() => setLoadingRecords(false));

    // Fetch các lịch hẹn chưa có kết quả của bệnh nhân này (với doctor hiện tại)
    setLoadingAppts(true);
    axiosInstance
      .get("/appointments")
      .then((res) => {
        const all = res.data.data || [];
        const patientApptList = all.filter(
          (a) =>
            (a.patientId?._id || a.patientId) === patient._id &&
            ["pending", "confirmed", "rescheduled", "completed"].includes(a.status)
        );
        setPatientAppts(patientApptList);
      })
      .catch(() => setPatientAppts([]))
      .finally(() => setLoadingAppts(false));
  }, [open, patient]);

  const handleSubmitResult = async () => {
    if (!selectedApptId) {
      toast.error("Vui lòng chọn lịch hẹn");
      return;
    }
    if (!noteForm.diagnosis.trim() || !noteForm.treatment.trim()) {
      toast.error("Vui lòng nhập chẩn đoán và phương pháp điều trị");
      return;
    }
    setSubmitting(true);
    try {
      await axiosInstance.post("/exam-results", {
        appointmentId: selectedApptId,
        ...noteForm,
      });
      toast.success("Lưu kết quả khám thành công!");
      // Refresh records
      const res = await axiosInstance.get(`/exam-results/by-patient?patientId=${patient._id}`);
      setRecords(res.data.data || []);
      setNoteForm({ diagnosis: "", treatment: "", prescription: "", note: "", nextDate: "" });
      setSelectedApptId("");
      setTab("history");
    } catch (err) {
      toast.error(err.response?.data?.message || "Lưu kết quả thất bại");
    } finally {
      setSubmitting(false);
    }
  };

  if (!patient) return null;

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <img
              src={getAvatarUrl(patient.avatar, patient.email)}
              alt={patient.name}
              className="h-9 w-9 rounded-full object-cover bg-muted"
            />
            {patient.name}
          </DialogTitle>
          <DialogDescription className="flex items-center gap-4 pt-1">
            <span className="flex items-center gap-1">
              <Mail className="h-3 w-3" />
              {patient.email}
            </span>
            {patient.phone && (
              <span className="flex items-center gap-1">
                <Phone className="h-3 w-3" />
                {patient.phone}
              </span>
            )}
          </DialogDescription>
        </DialogHeader>

        <Tabs value={tab} onValueChange={setTab} className="flex-1 overflow-hidden flex flex-col">
          <TabsList className="shrink-0">
            <TabsTrigger value="history" className="gap-1.5">
              <FileText className="h-4 w-4" />
              Lịch sử khám
              {records.length > 0 && (
                <span className="ml-1 rounded-full bg-primary/10 text-primary px-1.5 py-0.5 text-xs font-bold">
                  {records.length}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="appointments" className="gap-1.5">
              <Calendar className="h-4 w-4" />
              Lịch hẹn ({patientAppts.length})
            </TabsTrigger>
            <TabsTrigger value="add" className="gap-1.5">
              <Pencil className="h-4 w-4" />
              Nhập kết quả
            </TabsTrigger>
          </TabsList>

          {/* ── Lịch sử kết quả ── */}
          <TabsContent value="history" className="flex-1 overflow-auto mt-3">
            {loadingRecords ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : records.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <ClipboardList className="h-10 w-10 text-muted-foreground mb-3" />
                <p className="font-medium">Chưa có lịch sử khám</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Nhấn tab "Nhập kết quả" để thêm kết quả khám mới
                </p>
              </div>
            ) : (
              <ScrollArea className="h-full pr-2">
                <div className="space-y-3">
                  {records.map((r) => (
                    <Card key={r._id} className="border-l-4 border-l-primary">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <p className="font-semibold">{r.diagnosis}</p>
                          <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                            {r.date}
                          </span>
                        </div>
                        {r.treatment && (
                          <p className="text-sm text-muted-foreground">
                            <span className="font-medium text-foreground">Điều trị:</span>{" "}
                            {r.treatment}
                          </p>
                        )}
                        {r.prescription && (
                          <p className="text-sm text-muted-foreground mt-1">
                            <span className="font-medium text-foreground">Đơn thuốc:</span>{" "}
                            {r.prescription}
                          </p>
                        )}
                        {r.note && (
                          <p className="text-sm text-muted-foreground mt-1 italic">
                            Ghi chú: {r.note}
                          </p>
                        )}
                        {r.doctorName && (
                          <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                            <User className="h-3 w-3" /> {r.doctorName}
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </ScrollArea>
            )}
          </TabsContent>

          {/* ── Lịch hẹn ── */}
          <TabsContent value="appointments" className="flex-1 overflow-auto mt-3">
            {loadingAppts ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : patientAppts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <Calendar className="h-10 w-10 text-muted-foreground mb-3" />
                <p className="font-medium">Chưa có lịch hẹn</p>
              </div>
            ) : (
              <ScrollArea className="h-full pr-2">
                <div className="space-y-3">
                  {patientAppts.map((a) => {
                    const date = a.appointmentDate || a.date;
                    return (
                      <div
                        key={a._id}
                        className="flex items-center justify-between rounded-lg border p-3 text-sm"
                      >
                        <div>
                          <p className="font-medium">
                            {a.serviceId?.name || a.serviceName || "Dịch vụ"}
                          </p>
                          <p className="text-muted-foreground flex items-center gap-1 mt-0.5">
                            <Calendar className="h-3 w-3" />
                            {date
                              ? new Date(date).toLocaleDateString("vi-VN")
                              : "—"}{" "}
                            {a.startTime || a.timeSlot || ""}
                          </p>
                        </div>
                        <ApptBadge status={a.status} />
                      </div>
                    );
                  })}
                </div>
              </ScrollArea>
            )}
          </TabsContent>

          {/* ── Nhập kết quả mới ── */}
          <TabsContent value="add" className="flex-1 overflow-auto mt-3">
            <div className="space-y-4">
              {/* Chọn lịch hẹn */}
              <div className="space-y-2">
                <Label>Chọn lịch hẹn <span className="text-destructive">*</span></Label>
                {loadingAppts ? (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" /> Đang tải...
                  </div>
                ) : patientAppts.filter(a => a.status !== "cancelled").length === 0 ? (
                  <p className="text-sm text-muted-foreground">Bệnh nhân chưa có lịch hẹn nào</p>
                ) : (
                  <Select value={selectedApptId} onValueChange={setSelectedApptId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Chọn lịch hẹn..." />
                    </SelectTrigger>
                    <SelectContent>
                      {patientAppts
                        .filter(a => a.status !== "cancelled")
                        .map((a) => {
                          const date = a.appointmentDate || a.date;
                          const svc = a.serviceId?.name || a.serviceName || "Dịch vụ";
                          return (
                            <SelectItem key={a._id} value={a._id}>
                              {svc} —{" "}
                              {date ? new Date(date).toLocaleDateString("vi-VN") : "?"}{" "}
                              ({STATUS_LABELS[a.status] || a.status})
                            </SelectItem>
                          );
                        })}
                    </SelectContent>
                  </Select>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="pat-diagnosis">
                  Chẩn đoán <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="pat-diagnosis"
                  value={noteForm.diagnosis}
                  onChange={(e) => setNoteForm({ ...noteForm, diagnosis: e.target.value })}
                  placeholder="Nhập chẩn đoán bệnh"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="pat-treatment">
                  Phương pháp điều trị <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="pat-treatment"
                  value={noteForm.treatment}
                  onChange={(e) => setNoteForm({ ...noteForm, treatment: e.target.value })}
                  placeholder="Mô tả phương pháp điều trị"
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="pat-prescription">Đơn thuốc</Label>
                <Textarea
                  id="pat-prescription"
                  value={noteForm.prescription}
                  onChange={(e) => setNoteForm({ ...noteForm, prescription: e.target.value })}
                  placeholder="Kê đơn thuốc (tên thuốc, liều lượng, cách dùng)"
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="pat-note">Ghi chú / Lời dặn bệnh nhân</Label>
                <Textarea
                  id="pat-note"
                  value={noteForm.note}
                  onChange={(e) => setNoteForm({ ...noteForm, note: e.target.value })}
                  placeholder="Ghi chú thêm hoặc lời dặn cho bệnh nhân"
                  rows={2}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="pat-nextdate">Ngày tái khám đề nghị</Label>
                <input
                  id="pat-nextdate"
                  type="date"
                  value={noteForm.nextDate}
                  min={new Date(Date.now() + 86400000).toISOString().split("T")[0]}
                  onChange={(e) => setNoteForm({ ...noteForm, nextDate: e.target.value })}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
                <p className="text-xs text-muted-foreground">
                  Nếu điền, bệnh nhân sẽ nhận thông báo nhắc tái khám.
                </p>
              </div>

              <Button
                onClick={handleSubmitResult}
                disabled={submitting || !selectedApptId}
                className="w-full"
              >
                {submitting ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Đang lưu...</>
                ) : (
                  <><CheckCircle className="mr-2 h-4 w-4" />Lưu kết quả khám</>
                )}
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

// ── Main Page ────────────────────────────────────────────────────
export default function DoctorPatientsPage() {
  const [allPatients, setAllPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const fetchPatients = async () => {
    try {
      const res = await axiosInstance.get("/appointments");
      const appts = res.data.data || [];

      const patientMap = new Map();
      appts.forEach((a) => {
        const pid = a.patientId?._id;
        if (pid && !patientMap.has(pid)) {
          patientMap.set(pid, {
            _id: pid,
            name: a.patientId.fullName,
            phone: a.patientId.phone,
            email: a.patientId.email,
            avatar: a.patientId.avatar,
          });
        }
      });
      setAllPatients([...patientMap.values()]);
    } catch (err) {
      console.error(err);
      toast.error("Không thể tải danh sách bệnh nhân");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const patients = useMemo(() => {
    if (!search.trim()) return allPatients;
    const q = search.toLowerCase();
    return allPatients.filter(
      (p) =>
        p.name?.toLowerCase().includes(q) ||
        p.phone?.includes(q) ||
        p.email?.toLowerCase().includes(q)
    );
  }, [allPatients, search]);

  const handleOpen = (patient) => {
    setSelectedPatient(patient);
    setDialogOpen(true);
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
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Bệnh nhân</h1>
          <p className="text-muted-foreground">
            Danh sách bệnh nhân — click để xem hồ sơ và nhập kết quả
          </p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Tìm kiếm bệnh nhân..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {patients.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Users className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-lg font-medium">
              {search ? "Không tìm thấy bệnh nhân" : "Chưa có bệnh nhân"}
            </p>
            <p className="text-muted-foreground text-sm mt-1">
              {search ? "Thử tìm kiếm với từ khóa khác" : "Bệnh nhân sẽ xuất hiện sau khi có lịch hẹn"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {patients.map((patient) => (
            <Card
              key={patient._id}
              className="cursor-pointer hover:shadow-md hover:border-primary/30 transition-all duration-200"
              onClick={() => handleOpen(patient)}
            >
              <CardHeader>
                <div className="flex items-center gap-3">
                  <img
                    src={getAvatarUrl(patient.avatar, patient.email)}
                    alt={patient.name}
                    className="h-10 w-10 rounded-full object-cover bg-muted shrink-0"
                  />
                  <div className="min-w-0">
                    <CardTitle className="text-base truncate">{patient.name}</CardTitle>
                    <CardDescription className="flex items-center gap-1 mt-0.5">
                      <Phone className="h-3 w-3" />
                      {patient.phone || "Chưa cập nhật"}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Mail className="h-4 w-4 shrink-0" />
                  <span className="truncate">{patient.email}</span>
                </div>
                <p className="text-xs text-primary mt-3 font-medium">
                  Nhấn để xem hồ sơ &amp; nhập kết quả →
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Single dialog instance */}
      <PatientDetailDialog
        patient={selectedPatient}
        open={dialogOpen}
        onClose={() => {
          setDialogOpen(false);
          setSelectedPatient(null);
        }}
      />
    </div>
  );
}