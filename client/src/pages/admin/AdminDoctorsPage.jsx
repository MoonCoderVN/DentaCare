import { useEffect, useState, useCallback, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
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
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, Plus, Pencil, Trash2, Stethoscope, CalendarDays, Clock, Edit2, UserCheck } from "lucide-react";
import { AdminPageHeader, AdminStatCard, AdminToolbar, AdminSearchBox, AdminEmptyState, AdminLoadingState } from "@/components/admin/AdminUI";
import axiosInstance from "@/services/axiosInstance";
import { toast } from "sonner";
import { usePageFocus } from "@/hooks/usePageFocus";
import { useRealtimeRefresh } from "@/hooks/useRealtimeEvent";

const formatWeekRange = (monday) => {
  const start = monday.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" });
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  const end = sunday.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
  return `Tuần ${start} – ${end}`;
};

const getMonday = (date) => {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  const mon = new Date(d.setDate(diff));
  mon.setHours(0, 0, 0, 0);
  return mon;
};

const formatDate = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const DAY_LABELS = ["Chủ nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"];
const EMPTY_SCH = { dayOfWeek: 1, startTime: "08:00", endTime: "17:00", maxSlots: 10 };

export default function AdminDoctorsPage() {
  const refreshKey = useRealtimeRefresh(["doctor:changed", "service:changed", "schedule:changed"]);
  const [doctors, setDoctors] = useState([]);
  const [allServices, setAllServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(null);

  // ── Schedule management ──────────────────────────────────────────
  const [showScheduleDialog, setShowScheduleDialog] = useState(false);
  const [scheduleDoctor, setScheduleDoctor] = useState(null);   // bác sĩ đang quản lý
  const [schedules, setSchedules] = useState([]);
  const [schedulesLoading, setSchedulesLoading] = useState(false);
  const [schForm, setSchForm] = useState(EMPTY_SCH);
  const [editingSch, setEditingSch] = useState(null);
  const [showSchForm, setShowSchForm] = useState(false);
  const [savingSch, setSavingSch] = useState(false);

  // Week selection
  const [selectedMonday, setSelectedMonday] = useState(getMonday(new Date()));

  const weekOptions = useMemo(() => {
    const options = [];
    const today = new Date();
    let mon = getMonday(today);
    mon.setDate(mon.getDate() - 28);
    for (let i = 0; i < 20; i++) {
      options.push({ value: formatDate(mon), label: formatWeekRange(mon) });
      mon.setDate(mon.getDate() + 7);
    }
    return options;
  }, []);



  const openScheduleDialog = async (doctor) => {
    setScheduleDoctor(doctor);
    const userId = doctor.userId?._id || doctor.userId;
    setSchedules([]);
    setShowSchForm(false);
    setShowScheduleDialog(true);
    setSchedulesLoading(true);
    try {
      // Use User ID for schedules, and filter by current week if needed or fetch all
      const weekParam = formatDate(selectedMonday);
      const res = await axiosInstance.get(`/schedules/doctor/${userId}?weekStart=${weekParam}`);
      setSchedules(res.data.data || res.data.schedules || res.data || []);
    } catch {
      toast.error("Không thể tải ca làm việc");
    } finally {
      setSchedulesLoading(false);
    }
  };

  const handleSaveSch = async () => {
    if (schForm.startTime >= schForm.endTime) {
      toast.error("Giờ kết thúc phải sau giờ bắt đầu");
      return;
    }
    setSavingSch(true);
    try {
      const userId = scheduleDoctor.userId?._id || scheduleDoctor.userId;
      const payload = { 
        ...schForm, 
        doctorId: userId,
        weekStart: formatDate(selectedMonday)
      };

      if (editingSch) {
        await axiosInstance.put(`/schedules/${editingSch._id}`, payload);
        toast.success("Đã cập nhật ca làm việc");
      } else {
        await axiosInstance.post("/schedules", payload);
        toast.success("Đã thêm ca làm việc");
      }
      // Reload schedules
      const res = await axiosInstance.get(`/schedules/doctor/${userId}?weekStart=${formatDate(selectedMonday)}`);
      setSchedules(res.data.data || res.data.schedules || res.data || []);
      setShowSchForm(false);
      setEditingSch(null);
      setSchForm(EMPTY_SCH);
    } catch (err) {
      toast.error(err.response?.data?.message || "Thao tác thất bại");
    } finally {
      setSavingSch(false);
    }
  };

  const handleDeleteSch = async (id) => {
    try {
      await axiosInstance.delete(`/schedules/${id}`);
      setSchedules((prev) => prev.filter((s) => s._id !== id));
      toast.success("Đã xóa ca làm việc");
    } catch {
      toast.error("Xóa thất bại");
    }
  };
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    specialization: "",
    experience: 0,
    bio: "",
    services: [], // array of service IDs
  });

  useEffect(() => {
    fetchDoctors();
    fetchServices();
  }, [refreshKey]);

  // Refetch khi quay lại tab
  usePageFocus(useCallback(() => { fetchDoctors(); }, []));

  const fetchDoctors = async () => {
    try {
      const res = await axiosInstance.get("/doctors");
      const raw = res.data.data || res.data.doctors || [];
      const normalized = raw.map((doc) => ({
        ...doc,
        name: doc.name || doc.userId?.fullName || "",
        email: doc.email || doc.userId?.email || "",
        phone: doc.phone || doc.userId?.phone || "",
        specialization: doc.specialization || doc.specialty || "",
        isActive: doc.isActive ?? doc.userId?.isActive ?? true,
        services: (doc.services || []).filter((service) => service?.isDeleted !== true),
      }));
      setDoctors(normalized);
    } catch (error) {
      console.error("Error fetching doctors:", error);
      toast.error("Lỗi khi tải danh sách bác sĩ");
    } finally {
      setLoading(false);
    }
  };

  const fetchServices = async () => {
    try {
      const res = await axiosInstance.get("/services");
      setAllServices((res.data.data || res.data.services || []).filter((service) => service?.isDeleted !== true));
    } catch (error) {
      console.error("Error fetching services:", error);
    }
  };

  const availableServiceIds = useMemo(
    () => new Set(allServices.map((service) => service._id?.toString()).filter(Boolean)),
    [allServices]
  );

  const getVisibleDoctorServices = useCallback((services = []) => {
    return services.filter((service) => {
      if (!service) return false;
      if (typeof service === "object") {
        const id = service._id?.toString();
        return Boolean(id) && service.isDeleted !== true && (availableServiceIds.size === 0 || availableServiceIds.has(id));
      }
      return availableServiceIds.has(service.toString());
    });
  }, [availableServiceIds]);

  const handleServiceToggle = (serviceId) => {
    setFormData((prev) => {
      const exists = prev.services.includes(serviceId);
      return {
        ...prev,
        services: exists
          ? prev.services.filter((id) => id !== serviceId)
          : [...prev.services, serviceId],
      };
    });
  };

  const handleAddDoctor = async () => {
    if (!formData.name || !formData.email || !formData.password || !formData.specialization) {
      toast.error("Vui lòng điền đầy đủ thông tin bắt buộc");
      return;
    }
    try {
      await axiosInstance.post("/doctors", formData);
      toast.success("Đã thêm bác sĩ mới");
      setShowAddDialog(false);
      resetForm();
      fetchDoctors();
    } catch (error) {
      const msg = error.response?.data?.message || "Lỗi khi thêm bác sĩ";
      toast.error(msg);
    }
  };

  const handleEditDoctor = async () => {
    if (!selectedDoctor) return;
    try {
      await axiosInstance.put(`/doctors/${selectedDoctor._id}`, formData);
      toast.success("Đã cập nhật thông tin bác sĩ");
      setShowEditDialog(false);
      resetForm();
      fetchDoctors();
    } catch (error) {
      const msg = error.response?.data?.message || "Lỗi khi cập nhật bác sĩ";
      toast.error(msg);
    }
  };

  const handleDeleteDoctor = async (id) => {
    if (!confirm("Bạn có chắc muốn xóa bác sĩ này?")) return;
    try {
      await axiosInstance.delete(`/doctors/${id}`);
      toast.success("Đã xóa bác sĩ");
      fetchDoctors();
    } catch (error) {
      toast.error("Lỗi khi xóa bác sĩ");
    }
  };

  const toggleDoctorStatus = async (doctor) => {
    try {
      await axiosInstance.put(`/doctors/${doctor._id}`, { isActive: !doctor.isActive });
      toast.success(`Đã ${doctor.isActive ? "tắt" : "bật"} trạng thái bác sĩ`);
      fetchDoctors();
    } catch (error) {
      toast.error("Lỗi khi cập nhật trạng thái");
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      phone: "",
      password: "",
      specialization: "",
      experience: 0,
      bio: "",
      services: [],
    });
    setSelectedDoctor(null);
  };

  const openEditDialog = (doctor) => {
    setSelectedDoctor(doctor);
    // services có thể là array of objects (populated) hoặc array of IDs
    const serviceIds = getVisibleDoctorServices(doctor.services || []).map((s) =>
      typeof s === "object" ? s._id : s
    );
    setFormData({
      name: doctor.name,
      email: doctor.email,
      phone: doctor.phone,
      password: "",
      specialization: doctor.specialization,
      experience: doctor.experience || 0,
      bio: doctor.bio || "",
      services: serviceIds,
    });
    setShowEditDialog(true);
  };

  const filteredDoctors = doctors.filter((doc) => {
    const name = (doc.name || "").toLowerCase();
    const email = (doc.email || "").toLowerCase();
    const spec = (doc.specialization || "").toLowerCase();
    const term = searchTerm.toLowerCase();
    return name.includes(term) || email.includes(term) || spec.includes(term);
  });

  // Shared form fields (used in both Add + Edit dialogs)
  const renderDoctorForm = (idPrefix = "") => (
    <div className="grid gap-4 py-4">
      <div className="grid gap-2">
        <Label htmlFor={`${idPrefix}name`}>Họ và tên *</Label>
        <Input
          id={`${idPrefix}name`}
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="Nguyễn Văn A"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="grid gap-2">
          <Label htmlFor={`${idPrefix}email`}>Email *</Label>
          <Input
            id={`${idPrefix}email`}
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="doctor@example.com"
            disabled={!!selectedDoctor} // email không đổi khi edit
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor={`${idPrefix}phone`}>Số điện thoại</Label>
          <Input
            id={`${idPrefix}phone`}
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            placeholder="0901234567"
          />
        </div>
      </div>
      {!selectedDoctor && (
        <div className="grid gap-2">
          <Label htmlFor={`${idPrefix}password`}>Mật khẩu *</Label>
          <Input
            id={`${idPrefix}password`}
            type="password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            placeholder="Nhập mật khẩu"
          />
        </div>
      )}
      <div className="grid grid-cols-2 gap-4">
        <div className="grid gap-2">
          <Label htmlFor={`${idPrefix}specialization`}>Chuyên khoa *</Label>
          <Input
            id={`${idPrefix}specialization`}
            value={formData.specialization}
            onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
            placeholder="Nha khoa tổng quát"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor={`${idPrefix}experience`}>Kinh nghiệm (năm)</Label>
          <Input
            id={`${idPrefix}experience`}
            type="number"
            min="0"
            value={formData.experience}
            onChange={(e) =>
              setFormData({ ...formData, experience: parseInt(e.target.value) || 0 })
            }
          />
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor={`${idPrefix}bio`}>Giới thiệu</Label>
        <Textarea
          id={`${idPrefix}bio`}
          value={formData.bio}
          onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
          placeholder="Mô tả ngắn về bác sĩ..."
          rows={2}
        />
      </div>

      {/* Services assignment */}
      {allServices.length > 0 && (
        <div className="grid gap-2">
          <Label>Dịch vụ đảm nhận</Label>
          <div className="rounded-md border p-3 grid gap-2 max-h-40 overflow-y-auto">
            {allServices.map((svc) => (
              <div key={svc._id} className="flex items-center gap-2">
                <Checkbox
                  id={`${idPrefix}svc-${svc._id}`}
                  checked={formData.services.includes(svc._id)}
                  onCheckedChange={() => handleServiceToggle(svc._id)}
                />
                <label
                  htmlFor={`${idPrefix}svc-${svc._id}`}
                  className="text-sm cursor-pointer"
                >
                  {svc.name}
                </label>
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            Đã chọn: {formData.services.length}/{allServices.length} dịch vụ
          </p>
        </div>
      )}
    </div>
  );

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  const activeDoctors = doctors.filter((doctor) => doctor.isActive).length;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Đội ngũ chuyên môn"
        title="Bác sĩ"
        description="Quản lý hồ sơ bác sĩ, chuyên khoa, dịch vụ phụ trách và ca làm việc."
        action={(
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="mr-2 h-4 w-4" />
              Thêm bác sĩ
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[540px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Thêm bác sĩ mới</DialogTitle>
              <DialogDescription>Nhập thông tin bác sĩ mới vào hệ thống</DialogDescription>
            </DialogHeader>
            {renderDoctorForm("add-")}
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowAddDialog(false)}>
                Hủy
              </Button>
              <Button onClick={handleAddDoctor}>Thêm bác sĩ</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        )}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <AdminStatCard title="Tổng bác sĩ" value={doctors.length} icon={Stethoscope} color="text-primary" tone="bg-primary/10" />
        <AdminStatCard title="Đang hoạt động" value={activeDoctors} icon={UserCheck} color="text-green-600" tone="bg-green-50" />
        <AdminStatCard title="Tạm nghỉ" value={doctors.length - activeDoctors} icon={CalendarDays} color="text-orange-600" tone="bg-orange-50" />
      </div>

      <Card className="soft-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Stethoscope className="h-5 w-5" />
            Danh sách bác sĩ
          </CardTitle>
          <CardDescription>Tổng cộng {filteredDoctors.length} bác sĩ</CardDescription>
        </CardHeader>
        <CardContent>
          <AdminToolbar className="mb-6">
            <AdminSearchBox
              placeholder="Tìm kiếm bác sĩ..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </AdminToolbar>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Bác sĩ</TableHead>
                  <TableHead>Chuyên khoa</TableHead>
                  <TableHead>Kinh nghiệm</TableHead>
                  <TableHead>Dịch vụ</TableHead>
                  <TableHead>Trạng thái</TableHead>
                  <TableHead className="text-right">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDoctors.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      Không tìm thấy bác sĩ nào
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredDoctors.map((doctor) => {
                    const serviceCount = getVisibleDoctorServices(doctor.services || []).length;
                    return (
                      <TableRow key={doctor._id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                              <Stethoscope className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                              <p className="font-medium">BS. {doctor.name}</p>
                              <p className="text-sm text-muted-foreground">{doctor.email}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{doctor.specialization}</TableCell>
                        <TableCell>{doctor.experience || 0} năm</TableCell>
                        <TableCell>
                          {serviceCount > 0 ? (
                            <Badge variant="secondary">{serviceCount} dịch vụ</Badge>
                          ) : (
                            <span className="text-xs text-orange-500">Chưa gán</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={doctor.isActive ? "default" : "secondary"}
                            className="cursor-pointer"
                            onClick={() => toggleDoctorStatus(doctor)}
                          >
                            {doctor.isActive ? "Hoạt động" : "Tạm nghỉ"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              title="Quản lý ca làm việc"
                              onClick={() => openScheduleDialog(doctor)}
                            >
                              <CalendarDays className="h-4 w-4 text-blue-600" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => openEditDialog(doctor)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-red-600 hover:text-red-700"
                              onClick={() => handleDeleteDoctor(doctor._id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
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

      {/* Edit Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="sm:max-w-[540px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Chỉnh sửa bác sĩ</DialogTitle>
            <DialogDescription>Cập nhật thông tin bác sĩ</DialogDescription>
          </DialogHeader>
          {renderDoctorForm("edit-")}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>
              Hủy
            </Button>
            <Button onClick={handleEditDoctor}>Lưu thay đổi</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {/* ── Schedule Management Dialog ── */}
      <Dialog open={showScheduleDialog} onOpenChange={(v) => { setShowScheduleDialog(v); if (!v) { setShowSchForm(false); setEditingSch(null); setSchForm(EMPTY_SCH); } }}>
        <DialogContent className="sm:max-w-[560px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-primary" />
              Ca làm việc — BS. {scheduleDoctor?.name}
            </DialogTitle>
            <DialogDescription>
              Xem và thiết lập lịch làm việc cho từng tuần cụ thể
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Week Picker */}
            <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
              <Label className="text-xs font-bold whitespace-nowrap">Chọn tuần:</Label>
              <Select value={formatDate(selectedMonday)} onValueChange={(val) => {
                const newMon = new Date(val);
                setSelectedMonday(newMon);
                // Refresh schedules for this doctor and this week
                const userId = scheduleDoctor.userId?._id || scheduleDoctor.userId;
                axiosInstance.get(`/schedules/doctor/${userId}?weekStart=${val}`).then(res => {
                  setSchedules(res.data.data || res.data.schedules || res.data || []);
                });
              }}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {weekOptions.map(opt => (
                    <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Schedule list */}
            {schedulesLoading ? (
              <div className="flex justify-center py-8 text-muted-foreground text-sm">Đang tải...</div>
            ) : schedules.length === 0 && !showSchForm ? (
              <div className="flex flex-col items-center py-8 text-center gap-2">
                <Clock className="h-10 w-10 text-muted-foreground/40" />
                <p className="text-sm text-muted-foreground">Bác sĩ chưa có ca làm việc nào</p>
              </div>
            ) : (
              <div className="space-y-2">
                {schedules
                  .sort((a, b) => (a.dayOfWeek ?? 0) - (b.dayOfWeek ?? 0))
                  .map((s) => (
                    <div key={s._id} className="flex items-center justify-between rounded-lg border px-4 py-3 bg-muted/30">
                      <div>
                        <p className="font-medium text-sm">{DAY_LABELS[s.dayOfWeek] ?? `Ngày ${s.dayOfWeek}`}</p>
                        <p className="text-xs text-muted-foreground">
                          {s.startTime} – {s.endTime}
                          {s.maxSlots ? ` · Tối đa ${s.maxSlots} slot` : ""}
                        </p>
                      </div>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" onClick={() => {
                          setEditingSch(s);
                          setSchForm({ dayOfWeek: s.dayOfWeek ?? 1, startTime: s.startTime, endTime: s.endTime, maxSlots: s.maxSlots || 10 });
                          setShowSchForm(true);
                        }}>
                          <Edit2 className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive"
                          onClick={() => handleDeleteSch(s._id)}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}
              </div>
            )}

            {/* Inline add/edit form */}
            {showSchForm && (
              <div className="rounded-lg border p-4 space-y-3 bg-background">
                <p className="text-sm font-medium">{editingSch ? "Chỉnh sửa ca" : "Thêm ca mới"}</p>
                <div className="space-y-2">
                  <Label>Thứ trong tuần</Label>
                  <Select value={String(schForm.dayOfWeek)}
                    onValueChange={(v) => setSchForm((f) => ({ ...f, dayOfWeek: parseInt(v) }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {DAY_LABELS.map((label, idx) => (
                        <SelectItem key={idx} value={String(idx)}>{label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label>Giờ bắt đầu</Label>
                    <Input type="time" value={schForm.startTime}
                      onChange={(e) => setSchForm((f) => ({ ...f, startTime: e.target.value }))} />
                  </div>
                  <div className="space-y-2">
                    <Label>Giờ kết thúc</Label>
                    <Input type="time" value={schForm.endTime}
                      onChange={(e) => setSchForm((f) => ({ ...f, endTime: e.target.value }))} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Số slot tối đa</Label>
                  <Input type="number" min={1} max={50} value={schForm.maxSlots}
                    onChange={(e) => setSchForm((f) => ({ ...f, maxSlots: parseInt(e.target.value) || 10 }))} />
                </div>
                <div className="flex gap-2 pt-1">
                  <Button size="sm" onClick={handleSaveSch} disabled={savingSch}>
                    {savingSch ? "Đang lưu..." : editingSch ? "Cập nhật" : "Thêm ca"}
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => {
                    setShowSchForm(false); setEditingSch(null); setSchForm(EMPTY_SCH);
                  }}>Hủy</Button>
                </div>
              </div>
            )}

            {!showSchForm && (
              <Button variant="outline" className="w-full" onClick={() => {
                setEditingSch(null); setSchForm(EMPTY_SCH); setShowSchForm(true);
              }}>
                <Plus className="mr-2 h-4 w-4" />
                Thêm ca làm việc
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
