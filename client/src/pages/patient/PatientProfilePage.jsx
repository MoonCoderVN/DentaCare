import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import AvatarUpload from "@/components/common/AvatarUpload";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Mail, Phone, MapPin, Calendar, Loader2, HeartPulse, UserRound, Save } from "lucide-react";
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
        const [userRes, patientRes] = await Promise.allSettled([
          axiosInstance.get("/users/me"),
          axiosInstance.get("/patients/profile"),
        ]);

        const userData = userRes.status === "fulfilled" ? userRes.value.data.data : {};
        const patientData = patientRes.status === "fulfilled" ? patientRes.value.data.data : {};

        setFormData({
          name: userData.fullName || "",
          phone: userData.phone || "",
          dateOfBirth: patientData.dateOfBirth ? new Date(patientData.dateOfBirth).toISOString().split("T")[0] : "",
          gender: patientData.gender || "",
          address: patientData.address || "",
          medicalHistory: Array.isArray(patientData.medicalHistory) ? patientData.medicalHistory.join(", ") : "",
          allergies: Array.isArray(patientData.allergies) ? patientData.allergies.join(", ") : "",
        });
      } catch (error) {
        console.error("Failed to fetch profile:", error);
        toast.error("Không thể tải hồ sơ cá nhân");
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const updateField = (field, value) => setFormData((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    let hasError = false;

    try {
      await axiosInstance.put("/users/profile", {
        fullName: formData.name,
        phone: formData.phone,
      });
    } catch (error) {
      hasError = true;
      console.error("Failed to update user:", error);
    }

    try {
      await axiosInstance.put("/patients/profile", {
        dateOfBirth: formData.dateOfBirth || undefined,
        gender: formData.gender || undefined,
        address: formData.address,
        medicalHistory: formData.medicalHistory.split(",").map((item) => item.trim()).filter(Boolean),
        allergies: formData.allergies.split(",").map((item) => item.trim()).filter(Boolean),
      });
    } catch (error) {
      hasError = true;
      console.error("Failed to update patient profile:", error);
    }

    if (hasError) {
      toast.error("Cập nhật thất bại, vui lòng thử lại");
    } else {
      toast.success("Cập nhật hồ sơ thành công");
      try {
        const freshUser = await axiosInstance.get("/users/me");
        setUser(freshUser.data.data);
      } catch {
        // Ignore context refresh failure; saved data still persists.
      }
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="page-heading">
          <div className="space-y-2"><div className="skeleton h-4 w-28" /><div className="skeleton h-8 w-48" /><div className="skeleton h-4 w-72" /></div>
        </div>
        <div className="grid gap-6 xl:grid-cols-[340px_1fr]">
          <div className="soft-card p-6 space-y-4">
            <div className="flex flex-col items-center gap-3"><div className="skeleton h-20 w-20 rounded-full" /><div className="skeleton h-5 w-32" /><div className="skeleton h-4 w-40" /></div>
            {[1,2,3,4].map(i=><div key={i} className="skeleton h-10 w-full rounded-xl" />)}
          </div>
          <div className="space-y-6">
            <div className="soft-card p-6 space-y-4"><div className="skeleton h-6 w-40" /><div className="grid gap-4 sm:grid-cols-2">{[1,2,3,4].map(i=><div key={i} className="skeleton h-10 rounded-xl" />)}<div className="skeleton h-10 rounded-xl sm:col-span-2" /></div></div>
            <div className="soft-card p-6 space-y-4"><div className="skeleton h-6 w-36" />{[1,2].map(i=><div key={i} className="skeleton h-20 rounded-xl" />)}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="page-heading">
        <div className="min-w-0">
          <p className="text-sm font-medium text-primary">Hồ sơ cá nhân</p>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Thông tin của tôi</h1>
          <p className="mt-1 text-muted-foreground">
            Cập nhật thông tin liên hệ và dữ liệu y tế để phòng khám hỗ trợ bạn tốt hơn.
          </p>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[340px_1fr]">
        <Card className="soft-card h-fit xl:sticky xl:top-6">
          <CardHeader className="items-center text-center">
            <AvatarUpload size="lg" />
            <div>
              <CardTitle className="mt-3">{user?.fullName || formData.name}</CardTitle>
              <CardDescription>{user?.email}</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <ProfileLine icon={Mail} label={user?.email || "Chưa cập nhật"} />
            <ProfileLine icon={Phone} label={formData.phone || "Chưa cập nhật số điện thoại"} />
            <ProfileLine icon={MapPin} label={formData.address || "Chưa cập nhật địa chỉ"} />
            <ProfileLine
              icon={Calendar}
              label={formData.dateOfBirth ? new Date(formData.dateOfBirth).toLocaleDateString("vi-VN") : "Chưa cập nhật ngày sinh"}
            />
          </CardContent>
        </Card>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card className="soft-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserRound className="h-5 w-5 text-primary" />
                Thông tin cá nhân
              </CardTitle>
              <CardDescription>Dùng cho liên hệ và xác nhận lịch hẹn.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <Field label="Họ và tên" htmlFor="name">
                <Input id="name" value={formData.name} onChange={(e) => updateField("name", e.target.value)} placeholder="Nguyễn Văn A" />
              </Field>
              <Field label="Số điện thoại" htmlFor="phone">
                <Input id="phone" value={formData.phone} onChange={(e) => updateField("phone", e.target.value)} placeholder="0901234567" />
              </Field>
              <Field label="Ngày sinh" htmlFor="dateOfBirth">
                <Input id="dateOfBirth" type="date" value={formData.dateOfBirth} onChange={(e) => updateField("dateOfBirth", e.target.value)} />
              </Field>
              <Field label="Giới tính" htmlFor="gender">
                <Select value={formData.gender} onValueChange={(value) => updateField("gender", value)}>
                  <SelectTrigger id="gender">
                    <SelectValue placeholder="Chọn giới tính" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Nam</SelectItem>
                    <SelectItem value="female">Nữ</SelectItem>
                    <SelectItem value="other">Khác</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="address">Địa chỉ</Label>
                <Input id="address" value={formData.address} onChange={(e) => updateField("address", e.target.value)} placeholder="123 Nguyễn Huệ, Quận 1, TP.HCM" />
              </div>
            </CardContent>
          </Card>

          <Card className="soft-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <HeartPulse className="h-5 w-5 text-primary" />
                Thông tin y tế
              </CardTitle>
              <CardDescription>Thông tin này giúp bác sĩ chuẩn bị tốt hơn trước khi khám.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Field label="Tiền sử bệnh" htmlFor="medicalHistory" hint="Nhập nhiều mục, cách nhau bằng dấu phẩy.">
                <Textarea
                  id="medicalHistory"
                  value={formData.medicalHistory}
                  onChange={(e) => updateField("medicalHistory", e.target.value)}
                  placeholder="Ví dụ: Tiểu đường, huyết áp cao"
                  rows={3}
                />
              </Field>
              <Field label="Dị ứng" htmlFor="allergies" hint="Ví dụ dị ứng thuốc, thức ăn hoặc vật liệu nha khoa.">
                <Textarea
                  id="allergies"
                  value={formData.allergies}
                  onChange={(e) => updateField("allergies", e.target.value)}
                  placeholder="Ví dụ: Penicillin, Aspirin"
                  rows={3}
                />
              </Field>
              <div className="flex justify-end border-t pt-4">
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? (
                    <><Loader2 className="h-4 w-4 animate-spin" />Đang lưu...</>
                  ) : (
                    <><Save className="h-4 w-4" />Lưu thay đổi</>
                  )}
                </button>
              </div>
            </CardContent>
          </Card>
        </form>
      </div>
    </div>
  );
}

function Field({ label, htmlFor, hint, children }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function ProfileLine({ icon: Icon, label }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border bg-muted/30 p-3">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
      <span className="min-w-0 break-words">{label}</span>
    </div>
  );
}
