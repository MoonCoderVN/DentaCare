import { useEffect, useState, useCallback, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Plus, Pencil, Trash2, Clock, CalendarDays, Check, X, Filter, Users, LayoutGrid, ChevronLeft, ChevronRight, Calendar } from "lucide-react";
import { AdminPageHeader, AdminStatCard, AdminToolbar, AdminSearchBox, AdminEmptyState, AdminLoadingState } from "@/components/admin/AdminUI";
import axiosInstance from "@/services/axiosInstance";
import { toast } from "sonner";
import { usePageFocus } from "@/hooks/usePageFocus";
import { useRealtimeRefresh } from "@/hooks/useRealtimeEvent";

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

const formatWeekRange = (monday) => {
  const start = monday.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" });
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  const end = sunday.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
  return `Tuần ${start} – ${end}`;
};

const DAY_LABELS_BY_VALUE = ["Chủ nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"];
const ORDERED_DAYS = [
  { label: "Thứ 2", value: 1 },
  { label: "Thứ 3", value: 2 },
  { label: "Thứ 4", value: 3 },
  { label: "Thứ 5", value: 4 },
  { label: "Thứ 6", value: 5 },
  { label: "Thứ 7", value: 6 },
  { label: "Chủ nhật", value: 0 },
];

const getDayLabel = (dayOfWeek) => DAY_LABELS_BY_VALUE[Number(dayOfWeek)] || "Ngày";

const defaultForm = {
  dayOfWeek: "",
  startTime: "08:00",
  endTime: "17:00",
  maxSlots: 10,
};

export default function AdminSchedulesPage() {
  const refreshKey = useRealtimeRefresh(["schedule:changed", "doctor:changed"]);
  const [doctors, setDoctors] = useState([]);
  const [allSchedules, setAllSchedules] = useState([]);
  const [loading, setLoading] = useState(true);

  const weekOptions = useMemo(() => {
    const options = [];
    const today = new Date();
    let mon = getMonday(today);
    
    // Start from 4 weeks ago to 16 weeks ahead
    mon.setDate(mon.getDate() - 28);
    for (let i = 0; i < 20; i++) {
      const val = formatDate(mon);
      options.push({
        value: val,
        label: formatWeekRange(mon)
      });
      mon.setDate(mon.getDate() + 7);
    }
    return options;
  }, []);

  // Week selection - recurring mode removed
  const [selectedMonday, setSelectedMonday] = useState(getMonday(new Date()));

  // Form states
  const [showFormDialog, setShowFormDialog] = useState(false);
  const [editTarget, setEditTarget] = useState(null); 
  const [form, setForm] = useState(defaultForm);
  const [submitting, setSubmitting] = useState(false);

  // Bulk Assign states
  const [showBulkDialog, setShowBulkDialog] = useState(false);
  const [bulkForm, setBulkForm] = useState({
    doctorIds: [],
    days: [],
    startTime: "08:00",
    endTime: "17:00",
    maxSlots: 10,
  });
  const [bulkSubmitting, setBulkSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // ── Fetch all data ──────────────────────────────────────────────
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const weekParam = formatDate(selectedMonday);
      const [docRes, schRes] = await Promise.all([
        axiosInstance.get("/doctors"),
        axiosInstance.get(`/schedules/all?weekStart=${weekParam}`)
      ]);
      setDoctors(docRes.data.data || docRes.data.doctors || []);
      setAllSchedules(schRes.data.data || []);
    } catch {
      toast.error("Không thể tải dữ liệu lịch làm việc");
    } finally {
      setLoading(false);
    }
  }, [selectedMonday]);

  useEffect(() => {
    fetchData();
  }, [fetchData, refreshKey]);

  usePageFocus(fetchData);

  // ── Helpers ───────────────────────────────────────────────────
  const getScheduleFor = (userId, dayIdx) => {
    const schedulesForDay = allSchedules.filter(s => (s.doctorId?._id || s.doctorId) === userId && s.dayOfWeek === dayIdx);
    if (schedulesForDay.length === 0) return undefined;
    // Prefer specific week schedule over recurring (null)
    const specificSchedule = schedulesForDay.find(s => s.weekStart);
    return specificSchedule || schedulesForDay[0];
  };

  const openCreate = (userId, dayIdx) => {
    setEditTarget(null);
    setForm({
      ...defaultForm,
      dayOfWeek: String(dayIdx),
      doctorId: userId,
      weekStart: formatDate(selectedMonday)
    });
    setShowFormDialog(true);
  };

  const openEdit = (schedule) => {
    setEditTarget(schedule);
    setForm({
      dayOfWeek: String(schedule.dayOfWeek),
      startTime: schedule.startTime,
      endTime: schedule.endTime,
      maxSlots: schedule.maxSlots,
      doctorId: schedule.doctorId?._id || schedule.doctorId,
      weekStart: schedule.weekStart || null
    });
    setShowFormDialog(true);
  };

  const handleSubmit = async () => {
    if (form.dayOfWeek === "") return toast.error("Chọn ngày");
    if (form.startTime >= form.endTime) return toast.error("Giờ kết thúc không hợp lệ");

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        dayOfWeek: parseInt(form.dayOfWeek),
        maxSlots: parseInt(form.maxSlots) || 10,
      };

      if (editTarget) {
        await axiosInstance.put(`/schedules/${editTarget._id}`, payload);
      } else {
        await axiosInstance.post("/schedules", payload);
      }

      toast.success("Đã lưu ca làm việc");
      setShowFormDialog(false);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || "Lỗi khi lưu");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await axiosInstance.delete(`/schedules/${deleteTarget._id}`);
      toast.success("Đã xóa");
      setDeleteTarget(null);
      fetchData();
    } catch {
      toast.error("Lỗi khi xóa");
    } finally {
      setDeleting(false);
    }
  };

  const handleBulkAssign = async () => {
    if (bulkForm.doctorIds.length === 0) return toast.error("Vui lòng chọn ít nhất 1 bác sĩ");
    if (bulkForm.days.length === 0) return toast.error("Vui lòng chọn ít nhất 1 ngày");
    
    setBulkSubmitting(true);
    try {
      const payload = {
        ...bulkForm,
        weekStart: formatDate(selectedMonday)
      };
      await axiosInstance.post("/schedules/bulk", payload);
      toast.success(`Đã gán lịch thành công`);
      setShowBulkDialog(false);
      setBulkForm({ ...bulkForm, doctorIds: [], days: [] });
      fetchData();
    } catch (err) {
      toast.error("Gán lịch hàng loạt thất bại");
    } finally {
      setBulkSubmitting(false);
    }
  };

  const changeWeek = (direction) => {
    const next = new Date(selectedMonday);
    next.setDate(selectedMonday.getDate() + (direction * 7));
    setSelectedMonday(next);
  };

  const toggleBulkDoctor = (id) => {
    setBulkForm(prev => ({
      ...prev,
      doctorIds: prev.doctorIds.includes(id) 
        ? prev.doctorIds.filter(i => i !== id)
        : [...prev.doctorIds, id]
    }));
  };

  const toggleBulkDay = (dayIdx) => {
    setBulkForm(prev => ({
      ...prev,
      days: prev.days.includes(dayIdx)
        ? prev.days.filter(d => d !== dayIdx)
        : [...prev.days, dayIdx]
    }));
  };

  const selectAllDoctors = () => {
    const allIds = doctors.map(d => d.userId?._id || d.userId);
    setBulkForm(prev => ({ ...prev, doctorIds: allIds }));
  };

  const selectWeekdayDays = () => {
    setBulkForm(prev => ({ ...prev, days: [1, 2, 3, 4, 5] }));
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Điều phối ca trực"
        title="Lịch làm việc"
        description="Phân ca bác sĩ theo tuần, theo dõi giờ làm và gán nhanh lịch trực."
        action={(
          <div className="flex gap-2">
            <Button variant="outline" onClick={fetchData}>
              <Loader2 className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Làm mới
            </Button>
            <Button className="bg-primary hover:bg-primary/90 shadow-md" onClick={() => setShowBulkDialog(true)}>
              <LayoutGrid className="h-4 w-4 mr-2" />
              Gán lịch nhanh
            </Button>
          </div>
        )}
      />

      <Card className="soft-card rounded-xl border bg-card shadow-sm">
        <CardContent className="p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex w-full items-center gap-1 rounded-lg border bg-background p-1 shadow-sm sm:w-auto">
              <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => changeWeek(-1)}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              
              <Select value={formatDate(selectedMonday)} onValueChange={(val) => setSelectedMonday(new Date(val))}>
                <SelectTrigger className="h-9 w-full border-none shadow-none focus:ring-0 sm:w-[260px]">
                  <Calendar className="h-4 w-4 mr-2 text-primary" />
                  <SelectValue placeholder="Chọn tuần làm việc" />
                </SelectTrigger>
                <SelectContent>
                  {weekOptions.map(opt => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => changeWeek(1)}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>

            <Button 
              variant="outline" 
              size="sm" 
              className="h-10 text-primary font-medium px-4" 
              onClick={() => setSelectedMonday(getMonday(new Date()))}
            >
              Về tuần này
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="soft-card overflow-hidden rounded-xl border bg-card shadow-sm">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table className="min-w-[1180px]">
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead className="sticky left-0 z-20 w-[220px] border-r bg-muted/50 font-bold text-foreground">
                    Bác sĩ
                  </TableHead>
                  {ORDERED_DAYS.map((day) => (
                    <TableHead key={day.value} className="min-w-[140px] text-center font-bold text-foreground">
                      {day.label}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={8} className="h-64 text-center">
                      <div className="flex flex-col items-center gap-2 text-muted-foreground">
                        <Loader2 className="h-8 w-8 animate-spin" />
                        Đang tải dữ liệu...
                      </div>
                    </TableCell>
                  </TableRow>
                ) : doctors.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="h-64 text-center text-muted-foreground">
                      Không tìm thấy dữ liệu bác sĩ
                    </TableCell>
                  </TableRow>
                ) : (
                  doctors.map((doc) => {
                    const userId = doc.userId?._id || doc.userId;
                    return (
                      <TableRow key={doc._id} className="transition-colors hover:bg-muted/30">
                        <TableCell className="sticky left-0 z-10 border-r bg-card font-medium shadow-sm">
                          <div className="flex flex-col">
                            <span className="text-foreground">{doc.userId?.fullName || doc.name}</span>
                            <span className="text-xs text-muted-foreground truncate w-40">{doc.specialization}</span>
                          </div>
                        </TableCell>
                        {ORDERED_DAYS.map(({ value: dayIdx }) => {
                          const sch = getScheduleFor(userId, dayIdx);
                          return (
                            <TableCell key={dayIdx} className="border-r p-2 last:border-r-0">
                              {sch ? (
                                <div className="group relative flex min-h-16 flex-col items-center justify-center rounded-lg border bg-blue-50/60 p-2 text-center transition-all hover:border-blue-300 hover:shadow-sm">
                                  <p className="text-xs font-bold text-blue-700">{sch.startTime} – {sch.endTime}</p>
                                  <p className="text-[10px] text-blue-500 mt-1">{sch.maxSlots} slots</p>
                                  
                                  <div className="absolute inset-0 flex items-center justify-center gap-1 bg-blue-100/90 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg">
                                    <Button variant="ghost" size="icon" className="h-7 w-7 rounded-full bg-white shadow-sm hover:bg-blue-50" onClick={() => openEdit(sch)}>
                                      <Pencil className="h-3.5 w-3.5 text-blue-600" />
                                    </Button>
                                    <Button variant="ghost" size="icon" className="h-7 w-7 rounded-full bg-white shadow-sm hover:bg-red-50" onClick={() => setDeleteTarget(sch)}>
                                      <Trash2 className="h-3.5 w-3.5 text-red-600" />
                                    </Button>
                                  </div>
                                </div>
                              ) : (
                                <Button
                                  variant="ghost"
                                  className="h-16 w-full rounded-lg border-2 border-dashed border-muted-foreground/15 text-muted-foreground/50 transition-all hover:border-primary/30 hover:bg-primary/5 hover:text-primary"
                                  onClick={() => openCreate(userId, dayIdx)}
                                >
                                  <Plus className="h-4 w-4" />
                                </Button>
                              )}
                            </TableCell>
                          );
                        })}
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* ── Bulk Assign Dialog ── */}
      <Dialog open={showBulkDialog} onOpenChange={setShowBulkDialog}>
        <DialogContent className="sm:max-w-[650px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl flex items-center gap-2">
              <LayoutGrid className="h-6 w-6 text-primary" />
              Gán lịch làm việc nhanh
            </DialogTitle>
            <DialogDescription>
              Thiết lập cùng lúc cho nhiều bác sĩ và nhiều ngày trong tuần.
              Lưu ý: Lịch cũ của bác sĩ vào những ngày này sẽ bị ghi đè.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Doctors Selection */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-base font-bold flex items-center gap-2">
                  <Users className="h-4 w-4" /> Chọn bác sĩ
                </Label>
                <Button variant="link" size="sm" onClick={selectAllDoctors}>Chọn tất cả</Button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 p-3 border rounded-lg bg-muted/20">
                {doctors.map(d => {
                  const id = d.userId?._id || d.userId;
                  return (
                    <div key={id} className="flex items-center gap-2">
                      <Checkbox 
                        id={`bulk-doc-${id}`} 
                        checked={bulkForm.doctorIds.includes(id)}
                        onCheckedChange={() => toggleBulkDoctor(id)}
                      />
                      <label htmlFor={`bulk-doc-${id}`} className="text-sm cursor-pointer truncate">
                        {d.userId?.fullName || d.name}
                      </label>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Days Selection */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-base font-bold flex items-center gap-2">
                  <CalendarDays className="h-4 w-4" /> Chọn ngày trong tuần
                </Label>
                <Button variant="link" size="sm" onClick={selectWeekdayDays}>Thứ 2 - Thứ 6</Button>
              </div>
              <div className="flex flex-wrap gap-3 p-3 border rounded-lg bg-muted/20">
                {ORDERED_DAYS.map(({ label, value }) => (
                  <div key={value} className="flex items-center gap-2">
                    <Checkbox 
                      id={`bulk-day-${value}`}
                      checked={bulkForm.days.includes(value)}
                      onCheckedChange={() => toggleBulkDay(value)}
                    />
                    <label htmlFor={`bulk-day-${value}`} className="text-sm cursor-pointer">
                      {label}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            {/* Time and Slots */}
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label className="font-bold">Giờ bắt đầu</Label>
                <Input type="time" value={bulkForm.startTime} onChange={e => setBulkForm(f => ({ ...f, startTime: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label className="font-bold">Giờ kết thúc</Label>
                <Input type="time" value={bulkForm.endTime} onChange={e => setBulkForm(f => ({ ...f, endTime: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label className="font-bold">Slot tối đa</Label>
                <Input type="number" min={1} value={bulkForm.maxSlots} onChange={e => setBulkForm(f => ({ ...f, maxSlots: parseInt(e.target.value) || 10 }))} />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowBulkDialog(false)}>Hủy</Button>
            <Button onClick={handleBulkAssign} disabled={bulkSubmitting} className="min-w-[120px]">
              {bulkSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Gán lịch ngay"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Individual Form Dialog ── */}
      <Dialog open={showFormDialog} onOpenChange={setShowFormDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editTarget ? "Chỉnh sửa ca làm việc" : "Thêm ca làm việc mới"}</DialogTitle>
            <DialogDescription>
              {form.weekStart ? `Tuần ${form.weekStart} - ` : ''}{getDayLabel(form.dayOfWeek)} – {doctors.find(d => (d.userId?._id || d.userId) === form.doctorId)?.userId?.fullName || 'Bác sĩ'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Giờ bắt đầu</Label>
                <Input type="time" value={form.startTime} onChange={e => setForm(f => ({ ...f, startTime: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label>Giờ kết thúc</Label>
                <Input type="time" value={form.endTime} onChange={e => setForm(f => ({ ...f, endTime: e.target.value }))} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Số lượng lịch hẹn tối đa</Label>
              <Input type="number" min={1} value={form.maxSlots} onChange={e => setForm(f => ({ ...f, maxSlots: e.target.value }))} />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowFormDialog(false)}>Hủy</Button>
            <Button onClick={handleSubmit} disabled={submitting}>
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Lưu thay đổi"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirm delete */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa ca làm việc</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc muốn xóa ca làm việc này không? Hành động này không thể hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction className="bg-red-600 hover:bg-red-700" onClick={handleDelete} disabled={deleting}>
              {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Xác nhận xóa"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
