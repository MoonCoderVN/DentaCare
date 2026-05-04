import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, Clock, Search, ShieldCheck, Sparkles } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import axiosInstance from "@/services/axiosInstance";
import { getUploadUrl } from "@/utils/getUploadUrl";
import { useAuth } from "@/context/AuthContext";

const formatCurrency = (value) =>
  Number(value || 0).toLocaleString("vi-VN", { style: "currency", currency: "VND" });

const normalizeText = (value = "") =>
  String(value).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

function ServiceImage({ service }) {
  const [failed, setFailed] = useState(false);
  const image = typeof service?.image === "string" ? service.image.trim() : "";
  const src = !failed && image ? getUploadUrl(image, service?.updatedAt) : "";

  if (src) {
    return (
      <img
        src={src}
        alt={service?.name || "Dịch vụ nha khoa"}
        className="h-44 w-full object-cover"
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <div className="flex h-44 w-full items-center justify-center bg-primary/10 text-primary">
      <Sparkles className="h-10 w-10" />
    </div>
  );
}

export default function ServicesPage() {
  const { isAuthenticated, role } = useAuth();
  const [services, setServices] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const bookingHref = isAuthenticated && role === "patient" ? "/patient/book" : "/login";

  useEffect(() => {
    const fetchServices = async () => {
      setLoading(true);
      try {
        const res = await axiosInstance.get("/services");
        const items = res.data.data || res.data.services || [];
        setServices(Array.isArray(items) ? items.filter((s) => s?.isActive !== false) : []);
      } catch {
        setServices([]);
      } finally {
        setLoading(false);
      }
    };
    fetchServices();
  }, []);

  const filteredServices = useMemo(() => {
    const query = normalizeText(search);
    if (!query) return services;
    return services.filter((service) =>
      normalizeText([service.name, service.description, service.category].join(" ")).includes(query)
    );
  }, [search, services]);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main>
        <section className="bg-gradient-to-br from-primary to-cyan-700 py-20 text-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <Badge className="mb-4 bg-white/15 text-white hover:bg-white/20">Dịch vụ nha khoa</Badge>
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Chọn dịch vụ phù hợp cho nụ cười của bạn</h1>
              <p className="mt-5 text-lg text-cyan-50">
                Xem mô tả, thời lượng và giá tham khảo trước khi đặt lịch khám tại DentaCare.
              </p>
              <Button className="mt-8 bg-white text-primary hover:bg-cyan-50" asChild>
                <Link to={bookingHref}>
                  <Calendar className="mr-2 h-4 w-4" />
                  Đặt lịch ngay
                </Link>
              </Button>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col gap-4 rounded-2xl border bg-white p-4 shadow-sm sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm dịch vụ, danh mục hoặc mô tả..."
                className="pl-9"
              />
            </div>
            <span className="text-sm text-muted-foreground">{filteredServices.length} dịch vụ đang hiển thị</span>
          </div>

          {loading ? (
            <div className="py-20 text-center text-muted-foreground">Đang tải dịch vụ...</div>
          ) : filteredServices.length === 0 ? (
            <Card>
              <CardContent className="py-16 text-center text-muted-foreground">Chưa có dịch vụ phù hợp.</CardContent>
            </Card>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredServices.map((service) => (
                <Card key={service._id} className="overflow-hidden rounded-2xl border bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md">
                  <ServiceImage service={service} />
                  <CardContent className="p-5">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <Badge variant="outline">{service.category || "Nha khoa"}</Badge>
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3.5 w-3.5" />
                        {service.duration || 30} phút
                      </span>
                    </div>
                    <h2 className="text-lg font-semibold text-slate-900">{service.name}</h2>
                    <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">
                      {service.description || "Dịch vụ nha khoa được thực hiện bởi đội ngũ bác sĩ DentaCare."}
                    </p>
                    <div className="mt-5 flex items-center justify-between gap-3">
                      <p className="font-bold text-primary">{formatCurrency(service.price)}</p>
                      <Button size="sm" asChild>
                        <Link to={bookingHref}>
                          <ShieldCheck className="mr-2 h-4 w-4" />
                          Đặt lịch
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
