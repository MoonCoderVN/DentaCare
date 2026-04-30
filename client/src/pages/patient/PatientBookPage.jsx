"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { toast } from "sonner";
import { Calendar, Clock, User, Loader2, CheckCircle, AlertCircle, Search } from "lucide-react";
import axiosInstance from "../../services/axiosInstance";
import { getAvatarUrl } from "../../utils/getAvatarUrl";

const normalizeText = (value = "") =>
  value
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

export default function BookAppointmentPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  // Data
  const [services, setServices] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [isFallbackDoctors, setIsFallbackDoctors] = useState(false);
  const [serviceSearch, setServiceSearch] = useState("");
  const [doctorSearch, setDoctorSearch] = useState("");

  // Loading states per step
  const [servicesLoading, setServicesLoading] = useState(true);
  const [doctorsLoading, setDoctorsLoading] = useState(false);
  const [slotsLoading, setSlotsLoading] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    serviceId: "",
    doctorId: "",
    date: "",
    time: "",
    notes: "",
  });

  // Derived selections for display
  const selectedService = services.find((s) => s._id === formData.serviceId);
  const selectedDoctor = doctors.find((d) => d._id?.toString() === formData.doctorId?.toString());
  const filteredServices = useMemo(() => {
    const query = normalizeText(serviceSearch);
    if (!query) return services;

    return services.filter((service) => {
      const searchable = [
        service.name,
        service.description,
        service.price,
        service.duration,
      ].join(" ");
      return normalizeText(searchable).includes(query);
    });
  }, [services, serviceSearch]);

  // Date range
  const today = new Date();
  const minDate = today.toISOString().split("T")[0];
  const maxDate = new Date(today.getTime() + 60 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];

  // ──────────────────────────────────────────────────────────────
  // Step 1: Fetch services on mount
  // ──────────────────────────────────────────────────────────────
  useEffect(() => {
    const fetchServices = async () => {
      setServicesLoading(true);
      try {
        const res = await axiosInstance.get("/services");
        setServices(res.data.data || res.data.services || []);
      } catch (error) {
        console.error("Failed to fetch services:", error);
        toast.error("Không thể tải danh sách dịch vụ");
      } finally {
        setServicesLoading(false);
      }
    };
    fetchServices();
  }, []);

  // ──────────────────────────────────────────────────────────────
  // Step 2: Fetch doctors when service changes
  // ──────────────────────────────────────────────────────────────
  const fetchDoctors = useCallback(async (serviceId) => {
    setDoctorsLoading(true);
    setDoctors([]);
    setIsFallbackDoctors(false);
    try {
      const res = await axiosInstance.get(`/doctors?serviceId=${serviceId}`);
      const list = res.data.data || res.data.doctors || [];

      // Đánh dấu doctor nào thực sự có dịch vụ này (services array chứa serviceId)
      // để phân biệt với fallback
      const tagged = list.map((doc) => ({
        ...doc,
        matchesService: Array.isArray(doc.services)
          ? doc.services.some((s) =>
            (typeof s === "string" ? s : s?._id?.toString()) === serviceId
          )
          : false,
      }));

      // Nếu không ai match → backend đã fallback trả all → hiển thị thông báo
      const hasMatch = tagged.some((d) => d.matchesService);
      setIsFallbackDoctors(!hasMatch);
      setDoctors(tagged);
    } catch (error) {
      console.error("Failed to fetch doctors:", error);
      toast.error("Không thể tải danh sách bác sĩ");
    } finally {
      setDoctorsLoading(false);
    }
  }, []);

  const handleServiceSelect = (serviceId) => {
    if (serviceId === formData.serviceId) {
      setStep(2);
      if (doctors.length === 0) fetchDoctors(serviceId);
      return;
    }
    setFormData((prev) => ({ ...prev, serviceId, doctorId: "", date: "", time: "" }));
    setDoctors([]);
    setAvailableSlots([]);
    setDoctorSearch("");
    setStep(2);
    fetchDoctors(serviceId);
  };

  // ──────────────────────────────────────────────────────────────
  // Step 3: Fetch available slots when date changes
  // ──────────────────────────────────────────────────────────────
  // Step 2: Fetch all doctors for service and their slots to show aggregated availability
  const fetchAggregatedSlots = useCallback(async (serviceId, date) => {
    if (!serviceId || !date) return;
    setSlotsLoading(true);
    setAvailableSlots([]);
    setDoctors([]);
    try {
      const res = await axiosInstance.get(`/doctors/aggregated-slots?date=${date}&serviceId=${serviceId}`);
      const data = res.data.data || {};

      setAvailableSlots(data.slots || []);
      setDoctors(data.doctors || []);

    } catch (error) {
      console.error("Failed to fetch aggregated slots:", error);
      toast.error("Không thể tải khung giờ khám");
    } finally {
      setSlotsLoading(false);
    }
  }, []);

  const handleDateChange = (date) => {
    setFormData((prev) => ({ ...prev, date, time: "", doctorId: "" }));
    setAvailableSlots([]);
    setDoctorSearch("");
    if (date && formData.serviceId) {
      fetchAggregatedSlots(formData.serviceId, date);
    }
  };

  const handleTimeSelect = (time) => {
    setFormData((prev) => ({ ...prev, time, doctorId: "" }));
    setDoctorSearch("");
    setStep(3);
  };

  const handleDoctorSelect = (doctorId) => {
    if (doctorId === formData.doctorId) {
      setStep(4);
      return;
    }
    setFormData((prev) => ({ ...prev, doctorId }));
    setStep(4);
  };

  // ──────────────────────────────────────────────────────────────
  // Step 4: Submit booking
  // ──────────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    if (!formData.serviceId || !formData.doctorId || !formData.date || !formData.time) {
      toast.error("Vui lòng hoàn thành tất cả các bước");
      return;
    }

    setSubmitting(true);
    try {
      await axiosInstance.post("/appointments", {
        serviceId: formData.serviceId,
        doctorId: formData.doctorId,
        appointmentDate: formData.date,
        startTime: formData.time,
        note: formData.notes,
      });
      toast.success("Đặt lịch hẹn thành công!");
      setTimeout(() => navigate("/patient/appointments"), 1500);
    } catch (error) {
      const msg = error.response?.data?.message || "Đặt lịch thất bại, vui lòng thử lại";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  // ──────────────────────────────────────────────────────────────
  // Progress steps indicator
  // ──────────────────────────────────────────────────────────────
  const steps = [
    { label: "Dịch vụ", icon: <CheckCircle className="h-4 w-4" /> },
    { label: "Thời gian", icon: <Calendar className="h-4 w-4" /> },
    { label: "Bác sĩ", icon: <User className="h-4 w-4" /> },
    { label: "Xác nhận", icon: <CheckCircle className="h-4 w-4" /> },
  ];

  const slotForSelectedTime = availableSlots.find((s) => s.time === formData.time);
  const availableDoctorIds = slotForSelectedTime?.doctors || [];
  const availableDoctorsForTime = doctors.filter((doctor) =>
    availableDoctorIds.includes(doctor._id?.toString())
  );
  const filteredDoctors = useMemo(() => {
    const query = normalizeText(doctorSearch);
    if (!query) return availableDoctorsForTime;

    return availableDoctorsForTime.filter((doctor) => {
      const name = doctor.userId?.fullName || doctor.name || "";
      const spec = doctor.specialization || doctor.specialty || "";
      const searchable = [name, spec, doctor.userId?.email, doctor.phone].join(" ");
      return normalizeText(searchable).includes(query);
    });
  }, [availableDoctorsForTime, doctorSearch]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Đặt lịch hẹn</h1>
        <p className="text-muted-foreground">Chọn dịch vụ, bác sĩ và thời gian phù hợp</p>
      </div>

      {/* ── Progress Steps ── */}
      <div className="flex items-center justify-center gap-2">
        {[1, 2, 3, 4].map((s) => {
          const isCompleted = step > s;
          const isCurrent = step === s;
          const canJump =
            (s === 1) ||
            (s === 2 && formData.serviceId) ||
            (s === 3 && formData.serviceId && formData.date && formData.time) ||
            (s === 4 && formData.serviceId && formData.doctorId && formData.date && formData.time);

          return (
            <div key={s} className="flex items-center">
              <button
                onClick={() => canJump && setStep(s)}
                className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium transition-colors ${isCurrent ? "bg-primary text-primary-foreground ring-2 ring-primary ring-offset-2" :
                    isCompleted || canJump ? "bg-primary text-primary-foreground cursor-pointer" :
                      "bg-muted text-muted-foreground cursor-not-allowed"
                  }`}
              >
                {isCompleted ? <CheckCircle className="h-4 w-4" /> : s}
              </button>
              {s < 4 && (
                <div className={`h-1 w-12 transition-colors ${step > s ? "bg-primary" : "bg-muted"}`} />
              )}
            </div>
          );
        })}
      </div>

      {/* ── STEP 1: Choose Service ── */}
      {step === 1 && (
        <Card className="soft-card">
          <CardHeader>
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <CardTitle>Bước 1: Chọn dịch vụ</CardTitle>
                <CardDescription>Chọn dịch vụ bạn muốn sử dụng</CardDescription>
              </div>
              <div className="relative w-full lg:max-w-sm">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={serviceSearch}
                  onChange={(e) => setServiceSearch(e.target.value)}
                  placeholder="Tìm dịch vụ..."
                  className="h-10 pl-9"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {servicesLoading ? (
              <div className="flex items-center justify-center gap-2 py-8">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
                <span className="text-muted-foreground">Đang tải dịch vụ...</span>
              </div>
            ) : services.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-8 text-muted-foreground">
                <AlertCircle className="h-8 w-8" />
                <p>Chưa có dịch vụ nào. Vui lòng quay lại sau.</p>
              </div>
            ) : filteredServices.length === 0 ? (
              <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed py-10 text-center text-muted-foreground">
                <Search className="h-8 w-8" />
                <p>Không tìm thấy dịch vụ phù hợp.</p>
                <Button variant="outline" size="sm" onClick={() => setServiceSearch("")}>
                  Xóa tìm kiếm
                </Button>
              </div>
            ) : (
              <div className="space-y-6">
                <RadioGroup
                  value={formData.serviceId}
                  onValueChange={handleServiceSelect}
                  className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
                >
                  {filteredServices.map((service) => (
                    <div key={service._id} onClick={() => {
                      if (formData.serviceId === service._id) handleServiceSelect(service._id);
                    }}>
                      <RadioGroupItem value={service._id} id={`svc-${service._id}`} className="peer sr-only" />
                      <Label
                        htmlFor={`svc-${service._id}`}
                        className="flex h-full min-h-44 cursor-pointer flex-col items-start gap-3 rounded-xl border-2 border-muted bg-popover p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5"
                      >
                        <div className="flex w-full items-start justify-between gap-3">
                          <span className="text-base font-semibold leading-snug">{service.name}</span>
                          {formData.serviceId === service._id && (
                            <CheckCircle className="h-5 w-5 shrink-0 text-primary" />
                          )}
                        </div>
                        <span className="line-clamp-3 text-sm leading-6 text-muted-foreground">{service.description}</span>
                        <div className="mt-auto pt-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="secondary">
                              {service.price?.toLocaleString("vi-VN")}đ
                            </Badge>
                            <Badge variant="outline">{service.duration} phút</Badge>
                          </div>
                        </div>
                      </Label>
                    </div>
                  ))}
                </RadioGroup>

                {formData.serviceId && (
                  <div className="flex justify-end">
                    <Button onClick={() => setStep(2)}>
                      Tiếp tục
                    </Button>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* ── STEP 2: Choose Date & Time ── */}
      {step === 2 && (
        <Card>
          <CardHeader>
            <CardTitle>Bước 2: Chọn ngày và giờ</CardTitle>
            <CardDescription>
              Dịch vụ: <span className="font-medium text-primary">{selectedService?.name}</span>
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 sm:grid-cols-2">
              {/* Date picker */}
              <div className="space-y-2">
                <Label>Chọn ngày khám</Label>
                <input
                  type="date"
                  min={minDate}
                  max={maxDate}
                  value={formData.date}
                  onChange={(e) => handleDateChange(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>

              {/* Time slots */}
              <div className="space-y-2">
                <Label>Chọn giờ khám</Label>
                {!formData.date ? (
                  <p className="text-sm text-muted-foreground py-2">Vui lòng chọn ngày trước</p>
                ) : slotsLoading ? (
                  <div className="flex items-center gap-2 py-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-sm text-muted-foreground">Đang tải khung giờ...</span>
                  </div>
                ) : availableSlots.length === 0 ? (
                  <div className="flex items-center gap-2 py-2 text-muted-foreground">
                    <AlertCircle className="h-4 w-4" />
                    <span className="text-sm">Không có khung giờ trống cho dịch vụ này trong ngày này</span>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-2">
                    {availableSlots.map((slot) => {
                      // Check if slot is in the past (only if date is today)
                      const isToday = formData.date === new Date().toISOString().split("T")[0];
                      let isPast = false;
                      if (isToday) {
                        const [slotH, slotM] = slot.time.split(":").map(Number);
                        const now = new Date();
                        const nowH = now.getHours();
                        const nowM = now.getMinutes();
                        if (slotH < nowH || (slotH === nowH && slotM <= nowM)) {
                          isPast = true;
                        }
                      }

                      const canSelect = slot.available && !isPast;

                      return (
                        <Button
                          key={slot.time}
                          type="button"
                          size="sm"
                          variant={formData.time === slot.time ? "default" : "outline"}
                          disabled={!canSelect}
                          onClick={() => {
                            if (canSelect) {
                              handleTimeSelect(slot.time);
                            }
                          }}
                          className={!canSelect ? "opacity-40 cursor-not-allowed line-through" : ""}
                        >
                          {slot.time}
                        </Button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 flex justify-between">
              <Button variant="outline" onClick={() => setStep(1)}>
                Quay lại
              </Button>
              {formData.date && formData.time && (
                <Button onClick={() => setStep(3)}>
                  Tiếp tục
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* ── STEP 3: Choose Doctor ── */}
      {step === 3 && (
        <Card className="soft-card">
          <CardHeader>
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <CardTitle>Bước 3: Chọn bác sĩ</CardTitle>
                <CardDescription>
                  Bác sĩ sẵn sàng vào lúc <span className="font-medium text-primary">{formData.time}</span> ngày <span className="font-medium text-primary">{new Date(formData.date).toLocaleDateString("vi-VN")}</span>
                </CardDescription>
              </div>
              <div className="relative w-full lg:max-w-sm">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={doctorSearch}
                  onChange={(e) => setDoctorSearch(e.target.value)}
                  placeholder="Tìm bác sĩ..."
                  className="h-10 pl-9"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {availableDoctorsForTime.length === 0 ? (
              <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed py-10 text-center text-muted-foreground">
                <AlertCircle className="h-8 w-8" />
                <p>Rất tiếc, không còn bác sĩ nào trống vào giờ này. Vui lòng chọn giờ khác.</p>
                <Button variant="outline" onClick={() => setStep(2)} className="mt-2">
                  Quay lại chọn giờ
                </Button>
              </div>
            ) : filteredDoctors.length === 0 ? (
              <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed py-10 text-center text-muted-foreground">
                <Search className="h-8 w-8" />
                <p>Không tìm thấy bác sĩ phù hợp.</p>
                <Button variant="outline" size="sm" onClick={() => setDoctorSearch("")}>
                  Xóa tìm kiếm
                </Button>
              </div>
            ) : (
                <RadioGroup
                  value={formData.doctorId}
                  onValueChange={handleDoctorSelect}
                  className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
                >
                  {filteredDoctors.map((doctor) => {
                    const name = doctor.userId?.fullName || doctor.name || "Bác sĩ";
                    const spec = doctor.specialization || doctor.specialty || "";
                    return (
                      <div key={doctor._id} onClick={() => {
                        if (formData.doctorId === doctor._id) handleDoctorSelect(doctor._id);
                      }}>
                      <RadioGroupItem value={doctor._id} id={`doc-${doctor._id}`} className="peer sr-only" />
                      <Label
                        htmlFor={`doc-${doctor._id}`}
                        className="flex min-h-36 cursor-pointer items-start gap-4 rounded-xl border-2 border-muted bg-popover p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5"
                      >
                        <img
                          src={getAvatarUrl(doctor.userId?.avatar, doctor._id)}
                          alt={name}
                          className="h-14 w-14 shrink-0 rounded-full bg-muted object-cover ring-2 ring-background"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <span className="block truncate font-semibold">{name}</span>
                            {formData.doctorId === doctor._id && (
                              <CheckCircle className="h-5 w-5 shrink-0 text-primary" />
                            )}
                          </div>
                          <span className="mt-1 block text-sm text-muted-foreground">{spec || "Nha khoa tổng quát"}</span>
                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            <Badge variant="secondary">{formData.time}</Badge>
                            <Badge variant="outline">
                              {doctor.rating || 5.0} sao
                            </Badge>
                          </div>
                        </div>
                      </Label>
                      </div>
                    );
                  })}
                </RadioGroup>
            )}

            <div className="mt-6 flex justify-between">
              <Button variant="outline" onClick={() => setStep(2)}>
                Quay lại
              </Button>
              {formData.doctorId && (
                <Button onClick={() => setStep(4)}>
                  Tiếp tục
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* ── STEP 4: Confirmation ── */}
      {step === 4 && (
        <Card>
          <CardHeader>
            <CardTitle>Bước 4: Xác nhận thông tin</CardTitle>
            <CardDescription>Kiểm tra lại thông tin trước khi đặt lịch</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center gap-4 rounded-lg border p-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <CheckCircle className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground">Dịch vụ</p>
                  <p className="font-medium">{selectedService?.name}</p>
                  <p className="text-sm text-primary font-bold">{selectedService?.price?.toLocaleString("vi-VN")}đ</p>
                </div>
              </div>

              <div className="flex items-center gap-4 rounded-lg border p-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Calendar className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground">Ngày & Giờ</p>
                  <p className="font-medium">
                    {formData.date
                      ? new Date(formData.date).toLocaleDateString("vi-VN", {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })
                      : ""}
                  </p>
                  <p className="font-bold text-primary">Vào lúc {formData.time}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 rounded-lg border p-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <User className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground">Bác sĩ thực hiện</p>
                  <p className="font-medium">
                    {selectedDoctor?.userId?.fullName || selectedDoctor?.name}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {selectedDoctor?.specialization || selectedDoctor?.specialty}
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-2">
                <Label>Ghi chú thêm</Label>
                <Textarea
                  placeholder="Ghi chú về tình trạng răng miệng hoặc yêu cầu khác..."
                  value={formData.notes}
                  onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))}
                  rows={2}
                />
              </div>
            </div>

            <div className="mt-6 flex justify-between">
              <Button variant="outline" onClick={() => setStep(3)}>
                Quay lại
              </Button>
              <Button onClick={handleSubmit} disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Đang đặt lịch...
                  </>
                ) : (
                  "Xác nhận đặt lịch"
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
