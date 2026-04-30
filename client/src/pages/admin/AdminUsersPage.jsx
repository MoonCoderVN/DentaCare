import { useState, useEffect } from "react";
import {
  Card, CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { Search, Users, Loader2, ShieldCheck, Stethoscope, User, Plus } from "lucide-react";
import axiosInstance from "@/services/axiosInstance";
import { useAuth } from "@/context/AuthContext";

const ROLE_CONFIG = {
  admin:   { label: "Admin",     className: "bg-red-50 text-red-700 border-red-200",     icon: ShieldCheck },
  doctor:  { label: "Bác sĩ",   className: "bg-blue-50 text-blue-700 border-blue-200",   icon: Stethoscope },
  patient: { label: "Bệnh nhân",className: "bg-green-50 text-green-700 border-green-200",icon: User },
};

const EMPTY_DOCTOR_FORM = {
  fullName: "", email: "", password: "", phone: "",
  specialty: "", experience: "", bio: "",
};

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState(null);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  // Create doctor dialog
  const [showCreateDoctor, setShowCreateDoctor] = useState(false);
  const [doctorForm, setDoctorForm] = useState(EMPTY_DOCTOR_FORM);
  const [creating, setCreating] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get("/admin/users");
      setUsers(res.data.data || res.data.users || res.data || []);
    } catch (err) {
      console.error("Failed to fetch users:", err);
      toast.error("Không thể tải danh sách người dùng");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleToggle = async (userId, currentStatus) => {
    if (userId === currentUser?._id) {
      toast.error("Không thể thay đổi trạng thái tài khoản đang đăng nhập");
      return;
    }
    setTogglingId(userId);
    try {
      await axiosInstance.patch(`/admin/users/${userId}/toggle`);
      toast.success(currentStatus ? "Đã khóa tài khoản" : "Đã mở khóa tài khoản");
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || "Thao tác thất bại");
    } finally {
      setTogglingId(null);
    }
  };

  const handleCreateDoctor = async () => {
    if (!doctorForm.fullName || !doctorForm.email || !doctorForm.password || !doctorForm.specialty) {
      toast.error("Vui lòng điền đầy đủ thông tin bắt buộc");
      return;
    }
    setCreating(true);
    try {
      await axiosInstance.post("/admin/create-doctor", doctorForm);
      toast.success("Tạo tài khoản bác sĩ thành công!");
      setShowCreateDoctor(false);
      setDoctorForm(EMPTY_DOCTOR_FORM);
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || "Tạo tài khoản thất bại");
    } finally {
      setCreating(false);
    }
  };

  const filtered = users.filter((u) => {
    const matchSearch =
      search === "" ||
      u.email?.toLowerCase().includes(search.toLowerCase()) ||
      u.fullName?.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === "all" || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  const counts = {
    total:   users.length,
    admin:   users.filter((u) => u.role === "admin").length,
    doctor:  users.filter((u) => u.role === "doctor").length,
    patient: users.filter((u) => u.role === "patient").length,
    active:  users.filter((u) => u.isActive).length,
    locked:  users.filter((u) => !u.isActive).length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Quản lý người dùng</h1>
          <p className="text-muted-foreground">
            Tất cả tài khoản trong hệ thống — {counts.total} người dùng
          </p>
        </div>
        <Button onClick={() => { setDoctorForm(EMPTY_DOCTOR_FORM); setShowCreateDoctor(true); }}>
          <Plus className="mr-2 h-4 w-4" />
          Tạo tài khoản bác sĩ
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Admin",      value: counts.admin,   color: "text-red-600" },
          { label: "Bác sĩ",    value: counts.doctor,  color: "text-blue-600" },
          { label: "Bệnh nhân", value: counts.patient, color: "text-green-600" },
          { label: "Bị khóa",   value: counts.locked,  color: "text-orange-600" },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="pt-4 pb-3">
              <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
              <p className="text-sm text-muted-foreground">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Tìm kiếm theo tên hoặc email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={roleFilter} onValueChange={setRoleFilter}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="Vai trò" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tất cả vai trò</SelectItem>
            <SelectItem value="admin">Admin</SelectItem>
            <SelectItem value="doctor">Bác sĩ</SelectItem>
            <SelectItem value="patient">Bệnh nhân</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16">
              <Users className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-lg font-medium">Không tìm thấy người dùng nào</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Họ tên</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Vai trò</TableHead>
                  <TableHead>Trạng thái</TableHead>
                  <TableHead className="text-right">Hành động</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((u) => {
                  const roleConf = ROLE_CONFIG[u.role] || ROLE_CONFIG.patient;
                  const isSelf = u._id === currentUser?._id;
                  return (
                    <TableRow key={u._id}>
                      <TableCell className="font-medium">
                        {u.fullName || "—"}
                        {isSelf && (
                          <span className="ml-2 text-xs text-muted-foreground">(bạn)</span>
                        )}
                      </TableCell>
                      <TableCell className="text-muted-foreground">{u.email}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={roleConf.className}>
                          {roleConf.label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={
                            u.isActive
                              ? "bg-green-50 text-green-700 border-green-200"
                              : "bg-gray-100 text-gray-500 border-gray-200"
                          }
                        >
                          {u.isActive ? "Hoạt động" : "Bị khóa"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant={u.isActive ? "outline" : "default"}
                          size="sm"
                          disabled={isSelf || togglingId === u._id}
                          onClick={() => handleToggle(u._id, u.isActive)}
                        >
                          {togglingId === u._id ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : u.isActive ? (
                            "Khóa"
                          ) : (
                            "Mở khóa"
                          )}
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* ── Dialog: Tạo tài khoản bác sĩ ── */}
      <Dialog open={showCreateDoctor} onOpenChange={setShowCreateDoctor}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Tạo tài khoản bác sĩ mới</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2 col-span-2">
                <Label>Họ và tên <span className="text-destructive">*</span></Label>
                <Input value={doctorForm.fullName}
                  onChange={(e) => setDoctorForm({ ...doctorForm, fullName: e.target.value })}
                  placeholder="Nguyễn Văn A" />
              </div>
              <div className="space-y-2">
                <Label>Email <span className="text-destructive">*</span></Label>
                <Input type="email" value={doctorForm.email}
                  onChange={(e) => setDoctorForm({ ...doctorForm, email: e.target.value })}
                  placeholder="doctor@dentacare.vn" />
              </div>
              <div className="space-y-2">
                <Label>Mật khẩu <span className="text-destructive">*</span></Label>
                <Input type="password" value={doctorForm.password}
                  onChange={(e) => setDoctorForm({ ...doctorForm, password: e.target.value })}
                  placeholder="Tối thiểu 6 ký tự" />
              </div>
              <div className="space-y-2">
                <Label>Số điện thoại</Label>
                <Input value={doctorForm.phone}
                  onChange={(e) => setDoctorForm({ ...doctorForm, phone: e.target.value })}
                  placeholder="0901234567" />
              </div>
              <div className="space-y-2">
                <Label>Chuyên khoa <span className="text-destructive">*</span></Label>
                <Input value={doctorForm.specialty}
                  onChange={(e) => setDoctorForm({ ...doctorForm, specialty: e.target.value })}
                  placeholder="Nha khoa tổng quát" />
              </div>
              <div className="space-y-2">
                <Label>Số năm kinh nghiệm</Label>
                <Input type="number" min={0} value={doctorForm.experience}
                  onChange={(e) => setDoctorForm({ ...doctorForm, experience: e.target.value })}
                  placeholder="5" />
              </div>
              <div className="space-y-2 col-span-2">
                <Label>Giới thiệu ngắn</Label>
                <Input value={doctorForm.bio}
                  onChange={(e) => setDoctorForm({ ...doctorForm, bio: e.target.value })}
                  placeholder="Tốt nghiệp ĐH Y Dược TP.HCM..." />
              </div>
            </div>
            <p className="text-xs text-muted-foreground">Trường có dấu <span className="text-destructive">*</span> là bắt buộc.</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateDoctor(false)}>Hủy</Button>
            <Button onClick={handleCreateDoctor} disabled={creating}>
              {creating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Tạo tài khoản
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
