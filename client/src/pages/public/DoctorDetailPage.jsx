import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Calendar, Clock, Star, Stethoscope, UserRound } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import UserAvatar from "@/components/common/UserAvatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import axiosInstance from "@/services/axiosInstance";
import { useAuth } from "@/context/AuthContext";

const DAY_LABELS = ["Chủ nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"];
const ORDERED_DAYS = [1, 2, 3, 4, 5, 6, 0];

export default function DoctorDetailPage() {
  const { id } = useParams();
  const { isAuthenticated, role } = useAuth();
  const [doctor, setDoctor] = useState(null);
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const bookingHref = isAuthenticated && role === "patient" ? "/patient/book" : "/login";

  useEffect(() => {
    const fetchDoctor = async () => {
      setLoading(true);
      try {
        const res = await axiosInstance.get(`/doctors/${id}`);
        const detail = res.data.data || res.data.doctor || res.data;
        setDoctor(detail);

        const doctorUserId = detail?.userId?._id || detail?.userId;
        if (doctorUserId) {
          const scheduleRes = await axiosInstance.get(`/schedules/doctor/${doctorUserId}`);
          setSchedules(scheduleRes.data.data || scheduleRes.data.schedules || []);
        }
      } catch {
        setDoctor(null);
        setSchedules([]);
      } finally {
        setLoading(false);
      }
    };
    fetchDoctor();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="py-24 text-center text-muted-foreground">Đang tải hồ sơ bác sĩ...</div>
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="mx-auto max-w-3xl px-4 py-24 text-center">
          <h1 className="text-2xl font-bold">Không tìm thấy bác sĩ</h1>
          <p className="mt-2 text-muted-foreground">Hồ sơ bác sĩ không tồn tại hoặc đang tạm ẩn.</p>
          <Button className="mt-6" asChild>
            <Link to="/">Về trang chủ</Link>
          </Button>
        </div>
      </div>
    );
  }

  const name = doctor.userId?.fullName || doctor.name || "Bác sĩ DentaCare";
  const activeServices = (doctor.services || []).filter((service) => service?.isActive !== false);
  const scheduleByDay = new Map((schedules || []).map((item) => [Number(item.dayOfWeek), item]));

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main>
        <section className="bg-white">
          <div className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-[360px_1fr] lg:px-8">
            <Card className="h-fit rounded-2xl border shadow-sm">
              <CardContent className="p-6 text-center">
                <UserAvatar avatar={doctor.userId?.avatar} name={name} email={doctor.userId?.email} size="xl" className="mx-auto h-28 w-28 text-3xl" />
                <h1 className="mt-5 text-2xl font-bold text-slate-900">BS. {name.replace(/^BS\.?\s*/i, "")}</h1>
                <p className="mt-1 text-primary">{doctor.specialization || "Nha khoa tổng quát"}</p>
                <div className="mt-4 flex justify-center gap-2">
                  <Badge className="bg-amber-50 text-amber-700 hover:bg-amber-50">
                    <Star className="mr-1 h-3.5 w-3.5 fill-current" />
                    {Number(doctor.rating || 5).toFixed(1)}
                  </Badge>
                  <Badge variant="outline">{doctor.experience || 0} năm kinh nghiệm</Badge>
                </div>
                <Button className="mt-6 w-full" asChild>
                  <Link to={bookingHref}>
                    <Calendar className="mr-2 h-4 w-4" />
                    Đặt lịch với bác sĩ
                  </Link>
                </Button>
              </CardContent>
            </Card>

            <div className="space-y-6">
              <Card className="rounded-2xl border shadow-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <UserRound className="h-5 w-5 text-primary" />
                    Giới thiệu
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm leading-7 text-muted-foreground">
                  {doctor.bio || "Bác sĩ DentaCare luôn ưu tiên tư vấn rõ ràng, điều trị nhẹ nhàng và theo dõi sát quá trình phục hồi của bệnh nhân."}
                </CardContent>
              </Card>

              <Card className="rounded-2xl border shadow-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Stethoscope className="h-5 w-5 text-primary" />
                    Dịch vụ phụ trách
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {activeServices.length === 0 ? (
                    <p className="text-sm text-muted-foreground">Đang cập nhật dịch vụ phụ trách.</p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {activeServices.map((service) => (
                        <Badge key={service._id || service.name} variant="outline" className="rounded-full px-3 py-1">
                          {service.name}
                        </Badge>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="rounded-2xl border shadow-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5 text-primary" />
                    Lịch làm việc
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {ORDERED_DAYS.map((day) => {
                      const schedule = scheduleByDay.get(day);
                      return (
                        <div key={day} className="flex items-center justify-between rounded-xl border bg-slate-50 px-4 py-3">
                          <span className="font-medium text-slate-800">{DAY_LABELS[day]}</span>
                          {schedule ? (
                            <span className="text-sm text-primary">{schedule.startTime} - {schedule.endTime}</span>
                          ) : (
                            <span className="text-sm text-muted-foreground">Nghỉ</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
