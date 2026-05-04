import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { Pencil, Plus, Search, Trash2, Upload, Wrench, Activity, Clock, DollarSign } from "lucide-react";
import { AdminPageHeader, AdminStatCard, AdminToolbar, AdminSearchBox, AdminEmptyState, AdminLoadingState } from "@/components/admin/AdminUI";
import axiosInstance from "@/services/axiosInstance";
import { toast } from "sonner";
import { useRealtimeRefresh } from "@/hooks/useRealtimeEvent";
import { getUploadUrl } from "@/utils/getUploadUrl";

const emptyForm = {
  name: "",
  description: "",
  price: 0,
  duration: 30,
  category: "",
};

const formatPrice = (price) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(Number(price) || 0);

const buildServiceFormData = (formData, imageFile) => {
  const payload = new FormData();
  payload.append("name", formData.name);
  payload.append("description", formData.description || "");
  payload.append("price", Number(formData.price) || 0);
  payload.append("duration", Number(formData.duration) || 30);
  payload.append("category", formData.category || "");
  if (imageFile) payload.append("image", imageFile);
  return payload;
};

const normalizeImagePath = (value) =>
  typeof value === "string" ? value.trim() : "";

const getServiceImageUrl = (path, cacheKey) => {
  const imagePath = normalizeImagePath(path);
  if (!imagePath) return "";
  if (imagePath.startsWith("blob:") || imagePath.startsWith("data:")) return imagePath;
  return getUploadUrl(imagePath, cacheKey);
};

const ServiceThumbnail = ({ service, size = "table" }) => {
  const imagePath = normalizeImagePath(service?.image);
  const [imageFailed, setImageFailed] = useState(false);
  const imageUrl = imageFailed ? "" : getServiceImageUrl(imagePath, service?.updatedAt);
  const classes =
    size === "form"
      ? "h-32 w-full rounded-xl"
      : "h-12 w-12 rounded-lg";

  useEffect(() => {
    setImageFailed(false);
  }, [imagePath, service?.updatedAt]);

  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={service?.name || "Ảnh dịch vụ"}
        className={`${classes} object-cover`}
        onError={() => setImageFailed(true)}
      />
    );
  }

  return (
    <div className={`${classes} flex items-center justify-center bg-primary/10 text-primary`}>
      <Wrench className={size === "form" ? "h-8 w-8" : "h-5 w-5"} />
    </div>
  );
};

export default function AdminServicesPage() {
  const refreshKey = useRealtimeRefresh(["service:changed"]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  useEffect(() => {
    fetchServices();
  }, [refreshKey]);

  useEffect(() => {
    if (!imageFile) {
      setImagePreview("");
      return undefined;
    }

    const previewUrl = URL.createObjectURL(imageFile);
    setImagePreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [imageFile]);

  const fetchServices = async () => {
    try {
      const res = await axiosInstance.get("/services");
      setServices(res.data.data || res.data.services || []);
    } catch (error) {
      console.error("Error fetching services:", error);
      toast.error("Lỗi khi tải danh sách dịch vụ");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData(emptyForm);
    setSelectedService(null);
    setImageFile(null);
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Vui lòng chọn file ảnh");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Ảnh không được vượt quá 5MB");
      event.target.value = "";
      return;
    }

    setImageFile(file);
  };

  const handleAddService = async () => {
    try {
      await axiosInstance.post("/services", buildServiceFormData(formData, imageFile), {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Đã thêm dịch vụ mới");
      setShowAddDialog(false);
      resetForm();
      fetchServices();
    } catch (error) {
      console.error("Error adding service:", error);
      toast.error(error.response?.data?.message || "Lỗi khi thêm dịch vụ");
    }
  };

  const handleEditService = async () => {
    if (!selectedService) return;

    try {
      await axiosInstance.put(`/services/${selectedService._id}`, buildServiceFormData(formData, imageFile), {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Đã cập nhật dịch vụ");
      setShowEditDialog(false);
      resetForm();
      fetchServices();
    } catch (error) {
      console.error("Error updating service:", error);
      toast.error(error.response?.data?.message || "Lỗi khi cập nhật dịch vụ");
    }
  };

  const handleDeleteService = async (id) => {
    if (!confirm("Bạn có chắc muốn xóa dịch vụ này?")) return;

    try {
      await axiosInstance.delete(`/services/${id}`);
      toast.success("Đã xóa dịch vụ");
      fetchServices();
    } catch (error) {
      console.error("Error deleting service:", error);
      toast.error("Lỗi khi xóa dịch vụ");
    }
  };

  const toggleServiceStatus = async (service) => {
    try {
      await axiosInstance.put(`/services/${service._id}`, { isActive: !service.isActive });
      toast.success(`Đã ${service.isActive ? "tắt" : "bật"} dịch vụ`);
      fetchServices();
    } catch (error) {
      console.error("Error toggling status:", error);
      toast.error("Lỗi khi cập nhật trạng thái");
    }
  };

  const openEditDialog = (service) => {
    setSelectedService(service);
    setFormData({
      name: service.name || "",
      description: service.description || "",
      price: service.price || 0,
      duration: service.duration || 30,
      category: service.category || "",
    });
    setImageFile(null);
    setShowEditDialog(true);
  };

  const filteredServices = useMemo(() => {
    const term = searchTerm.toLowerCase();
    return services.filter((service) =>
      (service.name || "").toLowerCase().includes(term) ||
      (service.category || "").toLowerCase().includes(term)
    );
  }, [searchTerm, services]);

  const activeServices = services.filter((service) => service.isActive).length;
  const inactiveServices = services.length - activeServices;

  const renderForm = (mode) => {
    const currentImage = imagePreview || normalizeImagePath(selectedService?.image);
    const previewService = currentImage
      ? {
          name: formData.name || selectedService?.name,
          image: currentImage,
          updatedAt: imagePreview ? undefined : selectedService?.updatedAt,
        }
      : selectedService;

    return (
      <div className="grid gap-4 py-4">
        <div className="grid gap-2">
          <Label htmlFor={`${mode}-image`}>Ảnh dịch vụ</Label>
          <div className="overflow-hidden rounded-xl border bg-muted/20">
            <ServiceThumbnail service={previewService} size="form" />
          </div>
          <div className="flex items-center gap-3">
            <Input
              id={`${mode}-image`}
              type="file"
              accept="image/jpeg,image/png,image/gif,image/webp"
              onChange={handleImageChange}
            />
            <Upload className="h-4 w-4 text-muted-foreground" />
          </div>
          <p className="text-xs text-muted-foreground">Hỗ trợ jpg, png, gif, webp. Tối đa 5MB.</p>
        </div>

        <div className="grid gap-2">
          <Label htmlFor={`${mode}-name`}>Tên dịch vụ</Label>
          <Input
            id={`${mode}-name`}
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Khám tổng quát"
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor={`${mode}-description`}>Mô tả</Label>
          <Textarea
            id={`${mode}-description`}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Mô tả chi tiết dịch vụ..."
            rows={3}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="grid gap-2">
            <Label htmlFor={`${mode}-price`}>Giá (VND)</Label>
            <Input
              id={`${mode}-price`}
              type="number"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) || 0 })}
              placeholder="500000"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor={`${mode}-duration`}>Thời gian (phút)</Label>
            <Input
              id={`${mode}-duration`}
              type="number"
              value={formData.duration}
              onChange={(e) => setFormData({ ...formData, duration: Number(e.target.value) || 30 })}
              placeholder="30"
            />
          </div>
        </div>

        <div className="grid gap-2">
          <Label htmlFor={`${mode}-category`}>Danh mục</Label>
          <Input
            id={`${mode}-category`}
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            placeholder="Khám và tư vấn"
          />
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Danh mục điều trị"
        title="Dịch vụ"
        description="Quản lý dịch vụ nha khoa, ảnh hiển thị, giá và trạng thái hoạt động."
        action={(
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="mr-2 h-4 w-4" />
              Thêm dịch vụ
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[560px]">
            <DialogHeader>
              <DialogTitle>Thêm dịch vụ mới</DialogTitle>
              <DialogDescription>Nhập thông tin dịch vụ nha khoa mới</DialogDescription>
            </DialogHeader>
            {renderForm("add")}
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowAddDialog(false)}>
                Hủy
              </Button>
            <Button onClick={handleAddService}>Thêm dịch vụ</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
        )}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <AdminStatCard title="Tổng dịch vụ" value={services.length} description="trong danh mục" icon={Wrench} color="text-primary" tone="bg-primary/10" />
        <AdminStatCard title="Đang hoạt động" value={activeServices} description="hiển thị cho bệnh nhân" icon={Activity} color="text-green-600" tone="bg-green-50" />
        <AdminStatCard title="Tạm ngưng" value={inactiveServices} description="không nhận đặt lịch" icon={Clock} color="text-orange-600" tone="bg-orange-50" />
      </div>

      <Card className="soft-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wrench className="h-5 w-5" />
            Danh sách dịch vụ
          </CardTitle>
          <CardDescription>Tổng cộng {filteredServices.length} dịch vụ</CardDescription>
        </CardHeader>
        <CardContent>
          <AdminToolbar className="mb-7">
            <AdminSearchBox
              placeholder="Tìm kiếm dịch vụ..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </AdminToolbar>

          <div className="hidden overflow-hidden rounded-xl border bg-card shadow-sm md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Dịch vụ</TableHead>
                  <TableHead>Danh mục</TableHead>
                  <TableHead>Giá</TableHead>
                  <TableHead>Thời gian</TableHead>
                  <TableHead>Trạng thái</TableHead>
                  <TableHead className="text-right">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredServices.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">
                      Không tìm thấy dịch vụ nào
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredServices.map((service) => (
                    <TableRow key={service._id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <ServiceThumbnail service={service} />
                          <div>
                            <p className="font-medium">{service.name}</p>
                            <p className="line-clamp-1 text-sm text-muted-foreground">
                              {service.description}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{service.category || "Khác"}</Badge>
                      </TableCell>
                      <TableCell className="font-medium text-primary">
                        {formatPrice(service.price)}
                      </TableCell>
                      <TableCell>{service.duration || 30} phút</TableCell>
                      <TableCell>
                        <Badge
                          variant={service.isActive ? "default" : "secondary"}
                          className="cursor-pointer"
                          onClick={() => toggleServiceStatus(service)}
                        >
                          {service.isActive ? "Hoạt động" : "Tạm ngưng"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon" onClick={() => openEditDialog(service)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-red-600 hover:text-red-700"
                            onClick={() => handleDeleteService(service._id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
          <div className="grid gap-3 md:hidden">
            {filteredServices.length === 0 ? (
              <AdminEmptyState icon={Wrench} title="Không tìm thấy dịch vụ nào" />
            ) : filteredServices.map((service) => (
              <div key={service._id} className="admin-list-card">
                <div className="flex gap-3">
                  <ServiceThumbnail service={service} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold">{service.name}</p>
                        <p className="line-clamp-2 text-sm text-muted-foreground">{service.description}</p>
                      </div>
                      <Badge variant={service.isActive ? "default" : "secondary"} onClick={() => toggleServiceStatus(service)}>
                        {service.isActive ? "Hoạt động" : "Tạm ngưng"}
                      </Badge>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2 text-sm">
                      <Badge variant="outline">{service.category || "Khác"}</Badge>
                      <span className="flex items-center gap-1 font-medium text-primary"><DollarSign className="h-3.5 w-3.5" />{formatPrice(service.price)}</span>
                      <span className="flex items-center gap-1 text-muted-foreground"><Clock className="h-3.5 w-3.5" />{service.duration || 30} phút</span>
                    </div>
                    <div className="mt-3 flex justify-end gap-2">
                      <Button variant="outline" size="sm" onClick={() => openEditDialog(service)}><Pencil className="mr-1 h-3.5 w-3.5" />Sửa</Button>
                      <Button variant="outline" size="sm" className="text-red-600" onClick={() => handleDeleteService(service._id)}><Trash2 className="mr-1 h-3.5 w-3.5" />Xóa</Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="sm:max-w-[560px]">
          <DialogHeader>
            <DialogTitle>Chỉnh sửa dịch vụ</DialogTitle>
            <DialogDescription>Cập nhật thông tin dịch vụ</DialogDescription>
          </DialogHeader>
          {renderForm("edit")}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>
              Hủy
            </Button>
            <Button onClick={handleEditService}>Lưu thay đổi</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
