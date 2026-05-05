import { useEffect, useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
  ClipboardList,
  User,
} from "lucide-react";
import axiosInstance from "@/services/axiosInstance";
import { toast } from "sonner";
import { useRealtimeRefresh } from "@/hooks/useRealtimeEvent";
import UserAvatar from "@/components/common/UserAvatar";
import { isAppointmentOverdue } from "@/utils/appointmentStatus";

// ── Status helpers ───────────────────────────────────────────────
const STATUS_LABELS = {
  pending: "Chờ xác nhận",
  confirmed: "Đã xác nhận",
  rescheduled: "Đổi lịch",
  in_progress: "Đang khám",
  completed: "Hoàn thành",
  cancelled: "Đã hủy",
};

function ApptBadge({ appointment }) {
  if (isAppointmentOverdue(appointment)) return <span className="badge-status-overdue">Quá hạn</span>;
  const MAP = {
    pending:     <span className="badge-status-pending">Chờ xác nhận</span>,
    confirmed:   <span className="badge-status-confirmed">Đã xác nhận</span>,
    rescheduled: <span className="badge-status-pending">Đổi lịch</span>,
    in_progress: <span className="badge-status-confirmed">Đang khám</span>,
    completed:   <span className="badge-status-completed">Hoàn thành</span>,
    cancelled:   <span className="badge-status-cancelled">Đã hủy</span>,
  };
  return MAP[appointment?.status] ?? <span className="badge-status-pending">{appointment?.status}</span>;
}

// ── Patient detail Dialog ─────────────────────────────────────────
function PatientDetailDialog({ patient, open, onClose }) {
  const [tab, setTab] = useState("history");
  const [records, setRecords] = useState([]);
  const [patientAppts, setPatientAppts] = useState([]);
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [loadingAppts, setLoadingAppts] = useState(false);

  // Fetch khi mở dialog
  useEffect(() => {
    if (!open || !patient) return;
    setTab("history");

    // Fetch lịch sử kết quả
    setLoadingRecords(true);
    axiosInstance
      .get(`/exam-results/by-patient?patientId=${patient._id}`)
      .then((res) => setRecords(res.data.data || []))
      .catch(() => setRecords([]))
      .finally(() => setLoadingRecords(false));

    // Fetch các lịch hẹn của bệnh nhân này với doctor hiện tại
    setLoadingAppts(true);
    axiosInstance
      .get("/appointments")
      .then((res) => {
        const all = res.data.data || [];
        const patientApptList = all.filter(
          (a) =>
            (a.patientId?._id || a.patientId) === patient._id
        ).sort((a, b) => {
          const dateA = new Date(a.appointmentDate || a.date || 0);
          const dateB = new Date(b.appointmentDate || b.date || 0);
          if (dateB - dateA !== 0) return dateB - dateA;
          return (b.startTime || b.timeSlot || "").localeCompare(a.startTime || a.timeSlot || "");
        });
        setPatientAppts(patientApptList);
      })
      .catch(() => setPatientAppts([]))
      .finally(() => setLoadingAppts(false));
  }, [open, patient]);

  if (!patient) return null;

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <UserAvatar
              avatar={patient.avatar}
              name={patient.name}
              email={patient.email}
              size="sm"
              className="bg-muted ring-0"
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
                  Chưa có kết quả khám nào cho bệnh nhân này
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
                        <ApptBadge appointment={a} />
                      </div>
                    );
                  })}
                </div>
              </ScrollArea>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

// ── Main Page ────────────────────────────────────────────────────
export default function DoctorPatientsPage() {
  const refreshKey = useRealtimeRefresh(["appointment:changed", "exam-result:changed", "patient:changed", "user:changed"]);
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
        if (!pid) return;
        const appointmentDate = new Date(a.appointmentDate || a.date || 0);
        if (!patientMap.has(pid)) {
          patientMap.set(pid, {
            _id: pid,
            name: a.patientId.fullName,
            phone: a.patientId.phone,
            email: a.patientId.email,
            avatar: a.patientId.avatar,
            appointmentsCount: 0,
            completedCount: 0,
            lastAppointment: null,
          });
        }
        const patient = patientMap.get(pid);
        patient.appointmentsCount += 1;
        if (a.status === "completed") patient.completedCount += 1;
        if (!patient.lastAppointment || appointmentDate > new Date(patient.lastAppointment.appointmentDate || patient.lastAppointment.date || 0)) {
          patient.lastAppointment = a;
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
  }, [refreshKey]);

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
      <div className="space-y-6">
        <div className="page-heading">
          <div className="space-y-2"><div className="skeleton h-4 w-28" /><div className="skeleton h-8 w-48" /><div className="skeleton h-4 w-80" /></div>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {[1,2,3].map(i=><div key={i} className="skeleton h-20 rounded-2xl" />)}
        </div>
        <div className="skeleton h-12 w-full max-w-md rounded-2xl" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1,2,3,4,5,6].map(i=>(
            <div key={i} className="soft-card p-5 space-y-3">
              <div className="flex items-center gap-3">
                <div className="skeleton h-10 w-10 rounded-full" />
                <div className="space-y-1.5 flex-1"><div className="skeleton h-4 w-32" /><div className="skeleton h-3 w-24" /></div>
              </div>
              <div className="skeleton h-3 w-full" />
              <div className="grid grid-cols-2 gap-2">
                <div className="skeleton h-10 rounded-lg" /><div className="skeleton h-10 rounded-lg" />
              </div>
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
          <p className="text-sm font-medium text-primary">Hồ sơ bệnh nhân</p>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Bệnh nhân của tôi</h1>
          <p className="mt-1 text-muted-foreground">
            Tra cứu bệnh nhân từng đặt lịch với bạn, xem lịch sử khám và lịch hẹn liên quan.
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="stat-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Tổng bệnh nhân</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{allPatients.length}</div>
          </CardContent>
        </Card>
        <Card className="stat-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Lượt hẹn</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{allPatients.reduce((sum, item) => sum + item.appointmentsCount, 0)}</div>
          </CardContent>
        </Card>
        <Card className="stat-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Đã khám</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{allPatients.reduce((sum, item) => sum + item.completedCount, 0)}</div>
          </CardContent>
        </Card>
      </div>

      <Card className="soft-card">
        <CardContent className="p-4">
          <div className="relative max-w-md">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Tìm theo tên, số điện thoại hoặc email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="field-input pl-10"
            />
          </div>
        </CardContent>
      </Card>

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
              className="cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
              onClick={() => handleOpen(patient)}
            >
              <CardHeader>
                <div className="flex items-center gap-3">
                  <UserAvatar
                    avatar={patient.avatar}
                    name={patient.name}
                    email={patient.email}
                    size="md"
                    className="bg-muted ring-0"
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
                <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-lg bg-muted/60 p-2">
                    <p className="text-muted-foreground">Lượt hẹn</p>
                    <p className="font-semibold">{patient.appointmentsCount}</p>
                  </div>
                  <div className="rounded-lg bg-muted/60 p-2">
                    <p className="text-muted-foreground">Đã khám</p>
                    <p className="font-semibold">{patient.completedCount}</p>
                  </div>
                </div>
                <p className="mt-3 text-xs font-medium text-primary">
                  Xem hồ sơ bệnh nhân →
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
