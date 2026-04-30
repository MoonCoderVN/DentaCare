import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import AvatarUpload from "@/components/common/AvatarUpload";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Mail, Phone, MapPin, Calendar, Loader2 } from "lucide-react";
import axiosInstance from "@/services/axiosInstance";

export default function PatientProfilePage() {
  const { user, setUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    dateOfBirth: "",
    gender: "",
    address: "",
    medicalHistory: "",
    allergies: "",
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        // Tách thành 2 calls: user info + patient profile
        const [userRes, patientRes] = await Promise.allSettled([
          axiosInstance.get("/users/me"),
          axiosInstance.get("/patients/profile"),
        ]);

        const userData = userRes.status === "fulfilled" ? userRes.value.data.data : {};
        const patientData = patientRes.status === "fulfilled" ? patientRes.value.data.data : {};

        setFormData({
          name: userData.fullName || "",
          phone: userData.phone || "",
          dateOfBirth: patientData.dateOfBirth
            ? new Date(patientData.dateOfBirth).toISOString().split("T")[0]
            : "",
          gender: patientData.gender || "",
          address: patientData.address || "",
          medicalHistory: Array.isArray(patientData.medicalHistory)
            ? patientData.medicalHistory.join(", ")
            : "",
          allergies: Array.isArray(patientData.allergies)
            ? patientData.allergies.join(", ")
            : "",
        });
      } catch (error) {
        console.error("Failed to fetch profile:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    let hasError = false;

    try {
      // Call 1: update user info
      await axiosInstance.put("/users/profile", {
        fullName: formData.name,
        phone: formData.phone,
      });
    } catch (error) {
      hasError = true;
      console.error("Failed to update user:", error);
    }

    try {
      // Call 2: update patient profile
      await axiosInstance.put("/patients/profile", {
        dateOfBirth: formData.dateOfBirth || undefined,
        gender: formData.gender || undefined,
        address: formData.address,
        medicalHistory: formData.medicalHistory
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        allergies: formData.allergies
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      });
    } catch (error) {
      hasError = true;
      console.error("Failed to update patient profile:", error);
    }

    if (hasError) {
      toast.error("Cập nhật thất bại, vui lòng thử lại");
    } else {
      toast.success("Cập nhật hồ sơ thành công!");
      // Sync lại user trong AuthContext để header/avatar cập nhật ngay
      try {
        const freshUser = await axiosInstance.get("/users/me");
        setUser(freshUser.data.data);
      } catch { /* ignore */ }
    }
    setSaving(false);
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
        <h1 className="text-2xl font-bold tracking-tight">Hồ sơ cá nhân</h1>
        <p className="text-muted-foreground">
          Quản lý thông tin cá nhân và lịch sử y tế
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Profile Card */}
        <Card className="lg:col-span-1">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex flex-col items-center gap-2">
              <AvatarUpload size="lg" />
              <p className="text-xs text-muted-foreground">Nhấn vào ảnh để thay đổi</p>
            </div>
            <CardTitle>{user?.fullName}</CardTitle>
            <CardDescription>{user?.email}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span>{user?.email}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span>{formData.phone || "Chưa cập nhật"}</span>
              </div>
              {formData.address && (
                <div className="flex items-center gap-3">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span>{formData.address}</span>
                </div>
              )}
              {formData.dateOfBirth && (
                <div className="flex items-center gap-3">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>{new Date(formData.dateOfBirth).toLocaleDateString("vi-VN")}</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Edit Form */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Chỉnh sửa thông tin</CardTitle>
            <CardDescription>
              Cập nhật thông tin cá nhân và lịch sử y tế
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Họ và tên</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Nguyễn Văn A"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Số điện thoại</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="0901234567"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dateOfBirth">Ngày sinh</Label>
                  <Input
                    id="dateOfBirth"
                    type="date"
                    value={formData.dateOfBirth}
                    onChange={(e) =>
                      setFormData({ ...formData, dateOfBirth: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gender">Giới tính</Label>
                  <Select
                    value={formData.gender}
                    onValueChange={(value) =>
                      setFormData({ ...formData, gender: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Chọn giới tính" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Nam</SelectItem>
                      <SelectItem value="female">Nữ</SelectItem>
                      <SelectItem value="other">Khác</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="address">Địa chỉ</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="123 Nguyễn Huệ, Quận 1, TP.HCM"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="medicalHistory">
                  Tiền sử bệnh (cách nhau bằng dấu phẩy)
                </Label>
                <Textarea
                  id="medicalHistory"
                  value={formData.medicalHistory}
                  onChange={(e) =>
                    setFormData({ ...formData, medicalHistory: e.target.value })
                  }
                  placeholder="Vd: Tiểu đường, Huyết áp cao"
                  rows={2}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="allergies">
                  Dị ứng (cách nhau bằng dấu phẩy)
                </Label>
                <Textarea
                  id="allergies"
                  value={formData.allergies}
                  onChange={(e) =>
                    setFormData({ ...formData, allergies: e.target.value })
                  }
                  placeholder="Vd: Penicillin, Aspirin"
                  rows={2}
                />
              </div>
              <Button type="submit" disabled={saving}>
                {saving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Đang lưu...
                  </>
                ) : (
                  "Lưu thay đổi"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}