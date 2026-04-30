import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "../../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import {
  CheckCircle,
  Calendar,
  Users,
  Award,
  Clock,
  Shield,
  Star,
  Phone,
} from "lucide-react";
import Navbar from "../../components/layout/Navbar";
import heroImage from "../../assets/hero.png";

const services = [
  {
    title: "Khám tổng quát",
    description: "Kiểm tra sức khỏe răng miệng toàn diện, phát hiện sớm các vấn đề",
    price: "200.000đ",
    icon: CheckCircle,
  },
  {
    title: "Trám răng thẩm mỹ",
    description: "Phục hồi răng sâu, mất răng bằng vật liệu cao cấp",
    price: "300.000đ - 800.000đ",
    icon: Award,
  },
  {
    title: "Tẩy trắng răng",
    description: "Làm trắng răng an toàn, hiệu quả với công nghệ hiện đại",
    price: "1.500.000đ - 3.000.000đ",
    icon: Star,
  },
  {
    title: "Niềng răng chỉnh nha",
    description: "Chỉnh nha thẩm mỹ, niềng răng mắc cài và trong suốt",
    price: "20.000.000đ - 80.000.000đ",
    icon: Shield,
  },
];

const features = [
  {
    title: "Đội ngũ bác sĩ chuyên nghiệp",
    description: "Các bác sĩ giàu kinh nghiệm, được đào tạo chuyên sâu",
    icon: Users,
  },
  {
    title: "Trang thiết bị hiện đại",
    description: "Sử dụng công nghệ tiên tiến nhất trong ngành nha khoa",
    icon: Award,
  },
  {
    title: "Đặt lịch dễ dàng",
    description: "Đặt lịch hẹn trực tuyến 24/7, nhận thông báo tự động",
    icon: Calendar,
  },
  {
    title: "Hỗ trợ tận tâm",
    description: "Dịch vụ chăm sóc khách hàng 24/7, tư vấn miễn phí",
    icon: Phone,
  },
];

const doctors = [
  {
    name: "BS. Nguyễn Văn A",
    specialty: "Chỉnh nha",
    experience: "15 năm kinh nghiệm",
    rating: 4.9,
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=doctor1",
  },
  {
    name: "BS. Trần Thị B",
    specialty: "Nha khoa tổng quát",
    experience: "12 năm kinh nghiệm",
    rating: 4.8,
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=doctor2",
  },
  {
    name: "BS. Lê Văn C",
    specialty: "Phẫu thuật Implant",
    experience: "10 năm kinh nghiệm",
    rating: 4.9,
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=doctor3",
  },
];

const LandingPage = () => {
  // Scroll đến section khi vào URL có hash (vd: /#services)
  useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    if (hash) {
      setTimeout(() => {
        const el = document.getElementById(hash);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    }
  }, []);

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative isolate min-h-[calc(100svh-4rem)] overflow-hidden bg-foreground text-white">
          <img
            src={heroImage}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 -z-20 h-full w-full object-cover"
          />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-slate-950/85 via-slate-950/55 to-slate-950/20" />
          <div className="container mx-auto flex min-h-[calc(100svh-4rem)] items-center px-4 py-16 sm:py-20">
            <div className="max-w-3xl">
                <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl text-balance">
                  Chăm sóc sức khỏe răng miệng{" "}
                  <span className="text-cyan-200">chuyên nghiệp</span>
                </h1>
                <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/85">
                  DentaCare mang đến dịch vụ nha khoa chất lượng cao với đội ngũ bác sĩ 
                  chuyên nghiệp và trang thiết bị hiện đại. Đặt lịch hẹn dễ dàng, theo dõi 
                  lịch sử khám và nhận tư vấn miễn phí.
                </p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <Button size="lg" className="shadow-lg shadow-black/20" asChild>
                    <Link to="/register">
                      <Calendar className="mr-2 h-5 w-5" />
                      Đặt lịch ngay
                    </Link>
                  </Button>
                  <button
                    onClick={() => scrollTo("services")}
                    className="inline-flex items-center justify-center gap-2 rounded-md border border-white/35 bg-white/10 px-6 py-3 text-sm font-medium text-white shadow-sm backdrop-blur transition-colors hover:bg-white hover:text-foreground"
                  >
                    Tìm hiểu thêm
                  </button>
                </div>
                <div className="mt-12 grid max-w-xl grid-cols-3 gap-4 rounded-xl border border-white/15 bg-white/10 p-4 text-center shadow-2xl shadow-black/10 backdrop-blur">
                  <div>
                    <p className="text-3xl font-bold text-white">10+</p>
                    <p className="text-sm text-white/70">Năm kinh nghiệm</p>
                  </div>
                  <div>
                    <p className="text-3xl font-bold text-white">50K+</p>
                    <p className="text-sm text-white/70">Khách hàng</p>
                  </div>
                  <div>
                    <p className="text-3xl font-bold text-white">4.9</p>
                    <p className="text-sm text-white/70">Đánh giá</p>
                  </div>
                </div>
            </div>
          </div>
        </section>

        {/* Services Section */}
        <section id="services" className="scroll-mt-20 py-16 sm:py-20">
          <div className="container mx-auto px-4">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-foreground sm:text-4xl">
                Dịch vụ của chúng tôi
              </h2>
              <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
                DentaCare cung cấp đa dạng dịch vụ nha khoa từ khám tổng quát đến 
                các dịch vụ thẩm mỹ và phẫu thuật chuyên sâu
              </p>
            </div>
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {services.map((service) => (
                <Card key={service.title} className="group h-full border-primary/10 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg">
                  <CardHeader>
                    <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                      <service.icon className="h-6 w-6" />
                    </div>
                    <CardTitle className="text-lg">{service.title}</CardTitle>
                    <CardDescription>{service.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-lg font-semibold text-primary">{service.price}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="mt-12 text-center">
              <Button size="lg" variant="outline" asChild>
                <Link to="/login">Xem tất cả dịch vụ</Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="bg-muted/50 py-16 sm:py-20">
          <div className="container mx-auto px-4">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-foreground sm:text-4xl">
                Tại sao chọn DentaCare?
              </h2>
              <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
                Chúng tôi cam kết mang đến trải nghiệm dịch vụ nha khoa tốt nhất cho khách hàng
              </p>
            </div>
            <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((feature) => (
                <div key={feature.title} className="rounded-xl border bg-card p-6 text-center shadow-sm">
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <feature.icon className="h-8 w-8" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground">{feature.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Doctors Section */}
        <section id="doctors" className="scroll-mt-20 py-16 sm:py-20">
          <div className="container mx-auto px-4">
            <div className="text-center">
              <h2 className="text-3xl font-bold text-foreground sm:text-4xl">
                Đội ngũ bác sĩ
              </h2>
              <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
                Đội ngũ bác sĩ giàu kinh nghiệm, tận tâm với bệnh nhân
              </p>
            </div>
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {doctors.map((doctor) => (
                <Card key={doctor.name} className="text-center shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg">
                  <CardHeader>
                    <img
                      src={doctor.image}
                      alt={doctor.name}
                      className="mx-auto h-24 w-24 rounded-full bg-muted"
                    />
                    <CardTitle className="mt-4">{doctor.name}</CardTitle>
                    <CardDescription>{doctor.specialty}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">{doctor.experience}</p>
                    <div className="mt-2 flex items-center justify-center gap-1">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span className="font-medium">{doctor.rating}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section id="contact" className="scroll-mt-20 bg-primary py-16 text-primary-foreground sm:py-20">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold sm:text-4xl text-balance">
              Sẵn sàng chăm sóc sức khỏe răng miệng?
            </h2>
            <p className="mt-4 text-lg opacity-90 max-w-2xl mx-auto">
              Đặt lịch hẹn ngay hôm nay để được tư vấn và khám miễn phí. 
              Đội ngũ chuyên gia của chúng tôi luôn sẵn sàng hỗ trợ bạn.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Button size="lg" variant="secondary" asChild>
                <Link to="/register">
                  <Calendar className="mr-2 h-5 w-5" />
                  Đặt lịch hẹn
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary"
                asChild
              >
                <Link to="tel:1900xxxx">
                  <Phone className="mr-2 h-5 w-5" />
                  1900-xxxx
                </Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Working Hours */}
        <section id="about" className="scroll-mt-20 py-16 sm:py-20">
          <div className="container mx-auto px-4">
            <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
              <div>
                <h2 className="text-3xl font-bold text-foreground sm:text-4xl">
                  Giờ làm việc
                </h2>
                <p className="mt-4 text-muted-foreground">
                  Chúng tôi phục vụ bạn 6 ngày trong tuần với lịch trình linh hoạt
                </p>
                <div className="mt-8 overflow-hidden rounded-xl border bg-card shadow-sm">
                  <div className="flex items-center justify-between border-b px-5 py-4">
                    <span className="font-medium">Thứ 2 - Thứ 6</span>
                    <span className="font-semibold text-primary">8:00 - 20:00</span>
                  </div>
                  <div className="flex items-center justify-between border-b px-5 py-4">
                    <span className="font-medium">Thứ 7</span>
                    <span className="font-semibold text-primary">8:00 - 17:00</span>
                  </div>
                  <div className="flex items-center justify-between px-5 py-4">
                    <span className="font-medium">Chủ nhật</span>
                    <span className="font-semibold text-primary">8:00 - 12:00</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center">
                <Card className="w-full shadow-lg">
                  <CardHeader>
                    <Clock className="h-12 w-12 text-primary" />
                    <CardTitle className="mt-4">Đặt lịch hẹn nhanh</CardTitle>
                    <CardDescription>
                      Đăng ký tài khoản để đặt lịch hẹn trực tuyến nhanh chóng và tiện lợi
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button className="w-full" asChild>
                      <Link to="/register">Bắt đầu ngay</Link>
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Inline Footer */}
      <footer className="border-t bg-card">
        <div className="container mx-auto px-4 py-12">
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            <div>
              <Link to="/" className="flex items-center gap-2 mb-4">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-5 w-5"
                  >
                    <path d="M12 2a3 3 0 0 0-3 3v4a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                    <path d="M12 19v3" />
                  </svg>
                </div>
                <span className="text-xl font-bold text-foreground">DentaCare</span>
              </Link>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Hệ thống phòng khám nha khoa hiện đại với đội ngũ bác sĩ chuyên nghiệp, 
                trang thiết bị tiên tiến. Chăm sóc sức khỏe răng miệng toàn diện cho mọi gia đình.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-foreground mb-4">Liên kết nhanh</h3>
              <ul className="space-y-2">
                <li><a href="#services" onClick={(e) => { e.preventDefault(); scrollTo("services"); }} className="text-sm text-muted-foreground hover:text-foreground cursor-pointer">Dịch vụ</a></li>
                <li><a href="#doctors" onClick={(e) => { e.preventDefault(); scrollTo("doctors"); }} className="text-sm text-muted-foreground hover:text-foreground cursor-pointer">Đội ngũ bác sĩ</a></li>
                <li><a href="#about" onClick={(e) => { e.preventDefault(); scrollTo("about"); }} className="text-sm text-muted-foreground hover:text-foreground cursor-pointer">Về chúng tôi</a></li>
                <li><Link to="/login" className="text-sm text-muted-foreground hover:text-foreground">Đặt lịch hẹn</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-foreground mb-4">Dịch vụ</h3>
              <ul className="space-y-2">
                <li className="text-sm text-muted-foreground">Khám tổng quát</li>
                <li className="text-sm text-muted-foreground">Trám răng thẩm mỹ</li>
                <li className="text-sm text-muted-foreground">Tẩy trắng răng</li>
                <li className="text-sm text-muted-foreground">Niềng răng chỉnh nha</li>
                <li className="text-sm text-muted-foreground">Cấy ghép Implant</li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-foreground mb-4">Liên hệ</h3>
              <ul className="space-y-3">
                <li className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-primary shrink-0" />
                  <span className="text-sm text-muted-foreground">1900-xxxx</span>
                </li>
                <li className="flex items-start gap-3">
                  <Clock className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-sm text-muted-foreground">
                    T2-T6: 8:00-20:00<br />
                    T7: 8:00-17:00<br />
                    CN: 8:00-12:00
                  </span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8 pt-8 border-t flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">
              &copy; {new Date().getFullYear()} DentaCare. Tất cả quyền được bảo lưu.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
