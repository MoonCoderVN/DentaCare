// client/src/pages/patient/PatientHistoryPage.jsx
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { FileText, Calendar, User, Pill, Loader2, ClipboardX, CalendarClock } from "lucide-react";
import axiosInstance from "@/services/axiosInstance";
import { toast } from "sonner";

export default function PatientHistoryPage() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecords = async () => {
      try {
        const response = await axiosInstance.get("/patients/me/exam-results");
        setRecords(response.data.data || []);
      } catch (error) {
        console.error("Không thể tải lịch sử khám bệnh:", error.message);
        toast.error("Không thể tải lịch sử khám bệnh");
        setRecords([]);
      } finally {
        setLoading(false);
      }
    };

    fetchRecords();
  }, []);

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
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Lịch sử khám bệnh</h1>
        <p className="text-muted-foreground">
          Xem lại kết quả khám và đơn thuốc của bạn
        </p>
      </div>

      {/* Empty state */}
      {records.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted mb-4">
              <ClipboardX className="h-8 w-8 text-muted-foreground" />
            </div>
            <p className="text-lg font-medium">Chưa có lịch sử khám bệnh</p>
            <p className="text-sm text-muted-foreground mt-1">
              Lịch sử khám sẽ được hiển thị sau khi bạn hoàn thành các cuộc hẹn
            </p>
          </CardContent>
        </Card>
      ) : (
        <Accordion type="single" collapsible className="space-y-3">
          {records.map((record) => (
            <AccordionItem
              key={record._id}
              value={record._id}
              className="border rounded-lg px-4 bg-card"
            >
              <AccordionTrigger className="hover:no-underline py-4">
                <div className="flex items-center gap-4 text-left w-full">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{record.diagnosis}</p>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mt-0.5">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {record.date}
                      </span>
                      <span className="flex items-center gap-1">
                        <User className="h-3.5 w-3.5" />
                        {record.doctorName}
                      </span>
                    </div>
                  </div>
                </div>
              </AccordionTrigger>

              <AccordionContent className="pb-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">
                        Chẩn đoán
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm">{record.diagnosis}</p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">
                        Phương pháp điều trị
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm">{record.treatment}</p>
                    </CardContent>
                  </Card>

                  {record.prescription && (
                    <Card className="md:col-span-2">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                          <Pill className="h-4 w-4" />
                          Đơn thuốc
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm whitespace-pre-wrap">{record.prescription}</p>
                      </CardContent>
                    </Card>
                  )}

                  {(record.note || record.notes) && (
                    <Card className="md:col-span-2">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                          Ghi chú của bác sĩ
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm">{record.note || record.notes}</p>
                      </CardContent>
                    </Card>
                  )}

                  {record.nextDate && (
                    <Card className="md:col-span-2 border-amber-200 bg-amber-50">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-amber-700 flex items-center gap-2">
                          <CalendarClock className="h-4 w-4" />
                          Ngày tái khám được đề nghị
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm font-semibold text-amber-800">
                          {new Date(record.nextDate).toLocaleDateString("vi-VN", {
                            weekday: "long",
                            day: "2-digit",
                            month: "2-digit",
                            year: "numeric",
                          })}
                        </p>
                        <p className="text-xs text-amber-600 mt-1">
                          Nhớ đặt lịch trước để được ưu tiên phục vụ.
                        </p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      )}
    </div>
  );
}