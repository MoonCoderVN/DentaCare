import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import AvatarUpload from "@/components/common/AvatarUpload";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Mail, Phone, Stethoscope, Award, Loader2, Star } from "lucide-react";
import axiosInstance from "@/services/axiosInstance";

export default function DoctorProfilePage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [doctorProfile, setDoctorProfile] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    specialty: "",
    experience: 0,
    bio: "",
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        // Tách 2 calls: user info + doctor profile
        const [userRes, doctorRes] = await Promise.allSettled([
          axiosInstance.get("/users/me"),
          axiosInstance.get("/doctors/profile/me"),
        ]);

        const userData = userRes.status === "fulfilled" ? userRes.value.data.data : {};
        const doctorData = doctorRes.status === "fulfilled" ? doctorRes.value.data.data : {};

        setDoctorProfile(doctorData);
        setFormData({
          name: userData.fullName || "",
          phone: userData.phone || "",
          specialty: doctorData.specialization || doctorData.specialty || "",
          experience: doctorData.experience || 0,
          bio: doctorData.bio || "",
        });
      } catch (error) {
        console.error("Failed to fetch profile:", error);
      } finally {
        setLoading(false);
      }
    };

    if (user) fetchProfile();
  }, [user]);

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
      // Call 2: update doctor profile
      await axiosInstance.put("/doctors/profile/me", {
        specialization: formData.specialty,
        experience: formData.experience,
        bio: formData.bio,
      });
    } catch (error) {
      hasError = true;
      console.error("Failed to update doctor profile:", error);
    }

    if (hasError) {
      toast.error("Cập nhật thất bại, vui lòng thử lại");
    } else {
      toast.success("Cập nhật hồ sơ thành công!");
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
        <h1 className="text-2xl font-bold">Hồ sơ bác sĩ</h1>
        <p className="text-muted-foreground">
          Quản lý thông tin cá nhân và chuyên môn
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
            <CardTitle>BS. {user?.fullName}</CardTitle>
            <CardDescription>
              {formData.specialty || "Chưa cập nhật chuyên khoa"}
            </CardDescription>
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
              <div className="flex items-center gap-3">
                <Stethoscope className="h-4 w-4 text-muted-foreground" />
                <span>{formData.specialty || "Chưa cập nhật"}</span>
              </div>
              <div className="flex items-center gap-3">
                <Award className="h-4 w-4 text-muted-foreground" />
                <span>{formData.experience} năm kinh nghiệm</span>
              </div>
            </div>
            {doctorProfile?.rating > 0 && (
              <div className="mt-4 pt-4 border-t text-center">
                <div className="text-2xl font-bold text-yellow-500 flex justify-center">
                  {Array.from({ length: Math.floor(doctorProfile.rating) }).map((_, i) => (
                    <Star key={i} className="h-5 w-5 fill-current" />
                  ))}
                </div>
                <p className="text-sm text-muted-foreground">
                  Đánh giá: {doctorProfile.rating}/5
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Edit Form */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Chỉnh sửa thông tin</CardTitle>
            <CardDescription>
              Cập nhật thông tin cá nhân và chuyên môn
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
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    placeholder="Nguyễn Văn A"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Số điện thoại</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    placeholder="0901234567"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="specialty">Chuyên khoa</Label>
                  <Input
                    id="specialty"
                    value={formData.specialty}
                    onChange={(e) =>
                      setFormData({ ...formData, specialty: e.target.value })
                    }
                    placeholder="Nha khoa tổng quát"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="experience">Kinh nghiệm (năm)</Label>
                  <Input
                    id="experience"
                    type="number"
                    min="0"
                    value={formData.experience}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        experience: parseInt(e.target.value) || 0,
                      })
                    }
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="bio">Giới thiệu bản thân</Label>
                <Textarea
                  id="bio"
                  value={formData.bio}
                  onChange={(e) =>
                    setFormData({ ...formData, bio: e.target.value })
                  }
                  placeholder="Mô tả về kinh nghiệm và chuyên môn của bạn..."
                  rows={4}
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