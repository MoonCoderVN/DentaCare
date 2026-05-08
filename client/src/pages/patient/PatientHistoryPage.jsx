import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  FileText,
  Calendar,
  User,
  Pill,
  Loader2,
  ClipboardX,
  CalendarClock,
  Stethoscope,
  ArrowRight,
  Clock,
  RefreshCw,
} from "lucide-react";
import axiosInstance from "@/services/axiosInstance";
import { toast } from "sonner";
import { useRealtimeRefresh } from "@/hooks/useRealtimeEvent";

const normalizeHistoryResponse = (payload) => {
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.records)) return payload.records;
  if (Array.isArray(payload)) return payload;
  return [];
};

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("vi-VN", {
        weekday: "long",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })
    : "Đang cập nhật";

const getFetchMessage = (error) =>
  error?.response?.data?.message || error?.message || "Không thể tải lịch sử khám bệnh";

export default function PatientHistoryPage() {
  const refreshKey = useRealtimeRefresh(["exam-result:changed", "appointment:changed"]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");

  const fetchRecords = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setFetchError("");
    try {
      const response = await axiosInstance.get("/patients/me/exam-results");
      setRecords(normalizeHistoryResponse(response.data));
    } catch (error) {
      console.error("Failed to fetch exam history:", error);
      const message = getFetchMessage(error);
      setFetchError(message);
      setRecords([]);
      if (!silent) toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords, refreshKey]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="page-heading">
          <div className="space-y-2"><div className="skeleton h-4 w-24" /><div className="skeleton h-8 w-52" /><div className="skeleton h-4 w-80" /></div>
          <div className="skeleton h-9 w-36 rounded-full" />
        </div>
        <div className="relative space-y-4">
          <div className="absolute bottom-0 left-5 top-0 hidden w-px bg-border sm:block" />
          {[1, 2, 3].map((i) => (
            <div key={i} className="relative sm:pl-14">
              <div className="absolute left-0 top-5 hidden h-10 w-10 rounded-full border bg-background sm:block"><div className="skeleton h-full w-full rounded-full" /></div>
              <div className="soft-card overflow-hidden">
                <div className="space-y-2 border-b bg-muted/30 p-4">
                  <div className="skeleton h-5 w-24 rounded-full" />
                  <div className="skeleton h-6 w-56" />
                  <div className="skeleton h-4 w-40" />
                </div>
                <div className="grid gap-4 p-4 md:grid-cols-2">
                  <div className="skeleton h-20 rounded-xl" />
                  <div className="skeleton h-20 rounded-xl" />
                </div>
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
        <div className="min-w-0">
          <p className="text-sm font-medium text-primary">Hồ sơ y tế</p>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Lịch sử khám bệnh</h1>
          <p className="mt-1 text-muted-foreground">
            Theo dõi chẩn đoán, điều trị, đơn thuốc và lịch tái khám được bác sĩ đề nghị.
          </p>
        </div>
        <Button variant="outline" asChild>
          <Link to="/patient/book">
            Đặt lịch tái khám
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </div>

      {fetchError && (
        <div className="flex flex-col gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive sm:flex-row sm:items-center sm:justify-between">
          <span>{fetchError}</span>
          <Button variant="outline" size="sm" onClick={() => fetchRecords()} disabled={loading}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Thử lại
          </Button>
        </div>
      )}

      {records.length === 0 ? (
        <Card className="soft-card">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
              <ClipboardX className="h-8 w-8 text-muted-foreground" />
            </div>
            <p className="text-lg font-medium">Chưa có lịch sử khám bệnh</p>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">
              Lịch sử sẽ hiển thị sau khi lịch hẹn của bạn được hoàn thành hoặc bác sĩ nhập kết quả khám.
            </p>
            <Button className="mt-5" asChild>
              <Link to="/patient/book">Đặt lịch khám</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="relative space-y-4">
          <div className="absolute bottom-0 left-5 top-0 hidden w-px bg-border sm:block" />
          {records.map((record, index) => (
            <div key={record._id || record.appointmentId || index} className="relative sm:pl-14">
              <div className="absolute left-0 top-5 hidden h-10 w-10 items-center justify-center rounded-full border bg-background text-primary shadow-sm sm:flex">
                <FileText className="h-5 w-5" />
              </div>
              <Card className="soft-card overflow-hidden">
                <CardHeader className="border-b bg-muted/30">
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="secondary">Lần khám #{records.length - index}</Badge>
                        <Badge
                          variant={record.hasExamResult ? "default" : "outline"}
                          className={!record.hasExamResult ? "border-slate-200 bg-slate-50 text-slate-700" : ""}
                        >
                          {record.hasExamResult ? "Đã có kết quả chi tiết" : "Lịch đã hoàn thành"}
                        </Badge>
                        {record.nextDate && (
                          <Badge variant="outline" className="border-amber-200 bg-amber-50 text-amber-700">
                            Có lịch tái khám
                          </Badge>
                        )}
                      </div>
                      <CardTitle className="mt-3 text-lg">
                        {record.diagnosis || "Chưa có kết quả chi tiết"}
                      </CardTitle>
                      <CardDescription className="mt-2 flex flex-wrap gap-4">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {record.date || formatDate(record.appointmentDate || record.createdAt)}
                        </span>
                        {record.time && (
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            {record.time}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1">
                          <User className="h-4 w-4" />
                          {record.doctorName || "Bác sĩ DentaCare"}
                        </span>
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="grid gap-4 p-4 md:grid-cols-2">
                  <HistoryBlock icon={Stethoscope} title="Dịch vụ" content={record.serviceName} />
                  <HistoryBlock icon={Stethoscope} title="Chẩn đoán" content={record.diagnosis} />
                  <HistoryBlock icon={FileText} title="Phương pháp điều trị" content={record.treatment} />
                  {record.prescription && (
                    <HistoryBlock icon={Pill} title="Đơn thuốc" content={record.prescription} className="md:col-span-2" preWrap />
                  )}
                  {(record.note || record.notes) && (
                    <HistoryBlock title="Ghi chú của bác sĩ" content={record.note || record.notes} className="md:col-span-2" />
                  )}
                  {!record.hasExamResult && (
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 md:col-span-2">
                      Lịch hẹn này đã hoàn thành nhưng chưa có phiếu kết quả khám chi tiết.
                    </div>
                  )}
                  {record.nextDate && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 md:col-span-2">
                      <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
                          <CalendarClock className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="font-medium text-amber-900">Ngày tái khám được đề nghị</p>
                          <p className="mt-1 text-sm font-semibold text-amber-800">{formatDate(record.nextDate)}</p>
                          <p className="mt-1 text-xs text-amber-700">Bạn nên đặt lịch trước để được ưu tiên phục vụ.</p>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function HistoryBlock({ icon: Icon = FileText, title, content, className = "", preWrap = false }) {
  return (
    <div className={`rounded-xl border bg-background p-4 ${className}`}>
      <div className="mb-2 flex items-center gap-2 text-sm font-medium text-muted-foreground">
        <Icon className="h-4 w-4" />
        {title}
      </div>
      <p className={`text-sm leading-6 ${preWrap ? "whitespace-pre-wrap" : ""}`}>
        {content || "Chưa có thông tin"}
      </p>
    </div>
  );
}
