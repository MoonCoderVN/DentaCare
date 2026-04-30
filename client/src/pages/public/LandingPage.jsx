import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Award,
  Calendar,
  CheckCircle,
  Clock,
  FlaskConical,
  Phone,
  ShieldCheck,
  Star,
  Users,
} from "lucide-react";
import Navbar from "../../components/layout/Navbar";

const heroBackground =
  "https://images.unsplash.com/photo-1629909613654-28e377c37b09?q=80&w=2070&auto=format&fit=crop";

const services = [
  {
    title: "Khám tổng quát",
    description:
      "Kiểm tra sức khỏe răng miệng toàn diện, phát hiện sớm các vấn đề.",
    price: "200.000đ",
    icon: CheckCircle,
  },
  {
    title: "Trám răng thẩm mỹ",
    description:
      "Phục hồi răng sâu, mất răng bằng vật liệu cao cấp.",
    price: "300.000đ - 800.000đ",
    icon: FlaskConical,
  },
  {
    title: "Tẩy trắng răng",
    description:
      "Làm trắng răng an toàn, hiệu quả với công nghệ hiện đại.",
    price: "1.500.000đ - 3.000.000đ",
    icon: Star,
  },
  {
    title: "Niềng răng chỉnh nha",
    description:
      "Chỉnh nha thẩm mỹ, niềng răng mắc cài và trong suốt.",
    price: "20.000.000đ - 80.000.000đ",
    icon: ShieldCheck,
  },
];

const features = [
  {
    title: "Đội ngũ bác sĩ chuyên nghiệp",
    description: "Các bác sĩ giàu kinh nghiệm, được đào tạo chuyên sâu.",
    icon: Users,
  },
  {
    title: "Trang thiết bị hiện đại",
    description: "Sử dụng công nghệ tiên tiến nhất trong ngành nha khoa.",
    icon: FlaskConical,
  },
  {
    title: "Đặt lịch dễ dàng",
    description: "Đặt lịch hẹn trực tuyến 24/7, nhận thông báo tự động.",
    icon: Calendar,
  },
  {
    title: "Hỗ trợ tận tâm",
    description: "Dịch vụ chăm sóc khách hàng 24/7, tư vấn miễn phí.",
    icon: Phone,
  },
];

const doctors = [
  {
    name: "BS. Nguyễn Văn A",
    initial: "A",
    specialty: "Chỉnh nha",
    experience: "15 năm kinh nghiệm",
    rating: "4.9",
  },
  {
    name: "BS. Trần Thị B",
    initial: "B",
    specialty: "Nha khoa tổng quát",
    experience: "12 năm kinh nghiệm",
    rating: "4.8",
  },
  {
    name: "BS. Lê Văn C",
    initial: "C",
    specialty: "Phẫu thuật Implant",
    experience: "10 năm kinh nghiệm",
    rating: "4.9",
  },
];

const scrollTo = (id) => {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
};

const LandingPage = () => {
  useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    if (!hash) return;

    window.setTimeout(() => scrollTo(hash), 100);
  }, []);

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <Navbar />

      <main>
        <section
          className="relative flex min-h-[600px] items-center overflow-hidden py-20 text-white"
          style={{
            backgroundImage: `linear-gradient(rgba(15, 23, 42, 0.8), rgba(15, 23, 42, 0.8)), url(${heroBackground})`,
            backgroundPosition: "center",
            backgroundSize: "cover",
          }}
        >
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <h1 className="mb-6 text-4xl font-bold leading-tight text-white md:text-6xl">
                Chăm sóc sức khỏe răng miệng{" "}
                <span className="text-primary">chuyên nghiệp</span>
              </h1>
              <p className="mb-10 text-lg leading-relaxed text-slate-300">
                DentaCare mang đến dịch vụ nha khoa chất lượng cao với đội ngũ
                bác sĩ chuyên nghiệp và trang thiết bị hiện đại. Đặt lịch hẹn
                dễ dàng, theo dõi lịch sử khám và nhận tư vấn miễn phí.
              </p>
              <div className="mb-16 flex flex-wrap gap-4">
                <Link
                  to="/register"
                  className="group inline-flex items-center gap-2 rounded-lg bg-primary px-8 py-3.5 font-bold text-white shadow-lg shadow-primary/20 transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.02] hover:bg-primary/90 hover:shadow-xl hover:shadow-primary/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 motion-reduce:transform-none motion-reduce:transition-none"
                >
                  <Calendar className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:scale-110 motion-reduce:transform-none" />
                  Đặt lịch ngay
                </Link>
                <button
                  type="button"
                  onClick={() => scrollTo("services")}
                  className="rounded-lg border border-slate-700 bg-slate-800/80 px-8 py-3.5 font-bold text-white shadow-lg shadow-black/10 backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.02] hover:border-slate-500 hover:bg-slate-700 hover:shadow-xl hover:shadow-black/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 motion-reduce:transform-none motion-reduce:transition-none"
                >
                  Tìm hiểu thêm
                </button>
              </div>
              <div className="grid grid-cols-3 gap-5 border-t border-slate-700 pt-10 sm:gap-8">
                <div>
                  <div className="text-3xl font-bold">10+</div>
                  <div className="text-sm text-slate-400">Năm kinh nghiệm</div>
                </div>
                <div>
                  <div className="text-3xl font-bold">50K+</div>
                  <div className="text-sm text-slate-400">Khách hàng</div>
                </div>
                <div>
                  <div className="text-3xl font-bold">4.9</div>
                  <div className="text-sm text-slate-400">Đánh giá</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="services" className="scroll-mt-24 bg-white py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-16 text-center">
              <h2 className="mb-4 text-3xl font-bold text-slate-900">
                Dịch vụ của chúng tôi
              </h2>
              <p className="mx-auto max-w-2xl text-slate-500">
                DentaCare cung cấp đa dạng dịch vụ nha khoa từ khám tổng quát
                đến các dịch vụ thẩm mỹ và phẫu thuật chuyên sâu.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
              {services.map((service) => (
                <div
                  key={service.title}
                  className="group rounded-2xl border border-slate-100 bg-white p-8 transition-all duration-300 hover:-translate-y-2 hover:border-primary/40 hover:shadow-2xl hover:shadow-primary/10 focus-within:border-primary/40 focus-within:shadow-xl motion-reduce:transform-none motion-reduce:transition-none"
                >
                  <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-lg bg-sky-50 text-primary transition-all duration-300 group-hover:scale-110 group-hover:bg-primary group-hover:text-white group-hover:shadow-lg group-hover:shadow-primary/25 motion-reduce:transform-none">
                    <service.icon className="h-6 w-6 transition-transform duration-300 group-hover:rotate-3 motion-reduce:transform-none" />
                  </div>
                  <h3 className="mb-3 text-lg font-bold text-slate-900">
                    {service.title}
                  </h3>
                  <p className="mb-6 text-sm leading-relaxed text-slate-500">
                    {service.description}
                  </p>
                  <div className="font-bold text-primary">{service.price}</div>
                </div>
              ))}
            </div>
            <div className="mt-12 text-center">
              <Link
                to="/login"
                className="inline-flex rounded-lg border-2 border-slate-200 px-6 py-2.5 text-sm font-semibold text-slate-600 transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.02] hover:border-primary hover:text-primary hover:shadow-lg hover:shadow-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 motion-reduce:transform-none motion-reduce:transition-none"
              >
                Xem tất cả dịch vụ
              </Link>
            </div>
          </div>
        </section>

        <section className="bg-slate-50 py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-16 text-center">
              <h2 className="mb-4 text-3xl font-bold text-slate-900">
                Tại sao chọn DentaCare?
              </h2>
              <p className="mx-auto max-w-2xl text-slate-500">
                Chúng tôi cam kết mang đến trải nghiệm dịch vụ nha khoa tốt
                nhất cho khách hàng.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
              {features.map((feature) => (
                <div
                  key={feature.title}
                  className="group rounded-2xl bg-white p-10 text-center shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-xl hover:shadow-slate-200/80 motion-reduce:transform-none motion-reduce:transition-none"
                >
                  <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-sky-50 text-primary transition-all duration-300 group-hover:scale-110 group-hover:bg-primary group-hover:text-white group-hover:shadow-lg group-hover:shadow-primary/20 motion-reduce:transform-none">
                    <feature.icon className="h-8 w-8 transition-transform duration-300 group-hover:-rotate-3 motion-reduce:transform-none" />
                  </div>
                  <h3 className="mb-3 font-bold text-slate-900">
                    {feature.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-500">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="doctors" className="scroll-mt-24 bg-white py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-16 text-center">
              <h2 className="mb-4 text-3xl font-bold text-slate-900">
                Đội ngũ bác sĩ
              </h2>
              <p className="mx-auto max-w-2xl text-slate-500">
                Đội ngũ bác sĩ giàu kinh nghiệm, tận tâm với bệnh nhân.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
              {doctors.map((doctor) => (
                <div
                  key={doctor.name}
                  className="group rounded-2xl border border-slate-100 bg-white p-10 text-center shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-primary/25 hover:shadow-xl hover:shadow-primary/10 motion-reduce:transform-none motion-reduce:transition-none"
                >
                  <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full border-2 border-primary/20 bg-primary/10 text-3xl font-bold text-primary transition-all duration-300 group-hover:scale-110 group-hover:border-primary/40 group-hover:bg-primary group-hover:text-white group-hover:shadow-lg group-hover:shadow-primary/20 motion-reduce:transform-none">
                    {doctor.initial}
                  </div>
                  <h3 className="mb-1 text-lg font-bold text-slate-900">
                    {doctor.name}
                  </h3>
                  <p className="mb-4 text-sm font-medium text-primary">
                    {doctor.specialty}
                  </p>
                  <div className="mb-4 flex flex-col gap-2 text-sm text-slate-500">
                    <span>{doctor.experience}</span>
                    <div className="flex items-center justify-center gap-1 text-yellow-400 transition-colors duration-300 group-hover:text-yellow-500">
                      <Star className="h-4 w-4 fill-current transition-transform duration-300 group-hover:scale-125 motion-reduce:transform-none" />
                      <span className="font-bold text-slate-900">
                        {doctor.rating}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="contact" className="scroll-mt-24 bg-primary py-20">
          <div className="mx-auto max-w-7xl px-4 text-center text-white sm:px-6 lg:px-8">
            <h2 className="mb-6 text-3xl font-bold">
              Sẵn sàng chăm sóc sức khỏe răng miệng?
            </h2>
            <p className="mx-auto mb-10 max-w-2xl text-lg text-sky-50 opacity-90">
              Đặt lịch hẹn ngay hôm nay để được tư vấn và khám miễn phí. Đội
              ngũ chuyên gia của chúng tôi luôn sẵn sàng hỗ trợ bạn.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                to="/register"
                className="group inline-flex items-center gap-2 rounded-lg bg-white px-8 py-3.5 font-bold text-primary shadow-lg shadow-primary/20 transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.02] hover:bg-slate-100 hover:shadow-xl hover:shadow-slate-900/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary motion-reduce:transform-none motion-reduce:transition-none"
              >
                <Calendar className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:scale-110 motion-reduce:transform-none" />
                Đặt lịch hẹn
              </Link>
              <a
                href="tel:1900xxxx"
                className="rounded-lg border-2 border-white bg-transparent px-8 py-3.5 font-bold text-white transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.02] hover:bg-white hover:text-primary hover:shadow-xl hover:shadow-slate-900/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary motion-reduce:transform-none motion-reduce:transition-none"
              >
                Liên hệ ngay
              </a>
            </div>
          </div>
        </section>

        <section id="about" className="scroll-mt-24 bg-slate-50 py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
              <div>
                <h2 className="mb-4 text-3xl font-bold text-slate-900">
                  Giờ làm việc
                </h2>
                <p className="mb-8 text-slate-500">
                  Chúng tôi phục vụ bạn 6 ngày trong tuần với lịch trình linh
                  hoạt.
                </p>
                <div className="max-w-md space-y-4">
                  <div className="flex justify-between rounded-lg bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md hover:shadow-slate-200/80 motion-reduce:transform-none motion-reduce:transition-none">
                    <span className="font-medium text-slate-700">
                      Thứ 2 - Thứ 6
                    </span>
                    <span className="font-bold text-primary">8:00 - 20:00</span>
                  </div>
                  <div className="flex justify-between rounded-lg border-l-4 border-primary bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md hover:shadow-primary/10 motion-reduce:transform-none motion-reduce:transition-none">
                    <span className="font-medium text-slate-700">Thứ 7</span>
                    <span className="font-bold text-primary">8:00 - 17:00</span>
                  </div>
                  <div className="flex justify-between rounded-lg bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md hover:shadow-slate-200/80 motion-reduce:transform-none motion-reduce:transition-none">
                    <span className="font-medium text-slate-700">Chủ nhật</span>
                    <span className="font-bold text-primary">8:00 - 12:00</span>
                  </div>
                </div>
              </div>
              <div className="group rounded-3xl border border-slate-100 bg-white p-8 shadow-xl transition-all duration-300 hover:-translate-y-2 hover:border-primary/25 hover:shadow-2xl hover:shadow-primary/10 md:p-12 motion-reduce:transform-none motion-reduce:transition-none">
                <div className="mb-8 flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-50 text-primary transition-all duration-300 group-hover:scale-110 group-hover:bg-primary group-hover:text-white group-hover:shadow-lg group-hover:shadow-primary/20 motion-reduce:transform-none">
                  <Clock className="h-8 w-8 transition-transform duration-300 group-hover:rotate-6 motion-reduce:transform-none" />
                </div>
                <h3 className="mb-4 text-2xl font-bold text-slate-900">
                  Đặt lịch hẹn nhanh
                </h3>
                <p className="mb-8 leading-relaxed text-slate-500">
                  Đăng ký tài khoản để đặt lịch hẹn trực tuyến nhanh chóng và
                  tiện lợi.
                </p>
                <Link
                  to="/register"
                  className="inline-flex w-full justify-center rounded-xl bg-primary py-4 text-lg font-bold text-white shadow-lg shadow-primary/20 transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.01] hover:bg-primary/90 hover:shadow-xl hover:shadow-primary/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 motion-reduce:transform-none motion-reduce:transition-none"
                >
                  Bắt đầu ngay
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-100 bg-white pb-10 pt-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-16 grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-4">
            <div>
              <Link to="/" className="group mb-6 flex items-center gap-2 transition-all duration-300 hover:-translate-y-0.5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 motion-reduce:transform-none motion-reduce:transition-none">
                <div className="rounded-lg bg-primary p-2 text-white transition-transform duration-300 group-hover:scale-110 motion-reduce:transform-none">
                  <Users className="h-6 w-6" />
                </div>
                <span className="text-xl font-bold tracking-tight text-slate-800">
                  DentaCare
                </span>
              </Link>
              <p className="mb-6 text-sm leading-relaxed text-slate-500">
                Hệ thống phòng khám nha khoa hiện đại với đội ngũ bác sĩ chuyên
                nghiệp, trang thiết bị tiên tiến. Chăm sóc sức khỏe răng miệng
                toàn diện cho mọi gia đình.
              </p>
            </div>

            <div>
              <h4 className="mb-6 font-bold text-slate-900">
                Liên kết nhanh
              </h4>
              <ul className="space-y-4 text-sm text-slate-500">
                <li>
                  <button type="button" onClick={() => scrollTo("services")} className="transition-all duration-300 hover:translate-x-1 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 motion-reduce:transform-none motion-reduce:transition-none">
                    Dịch vụ
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => scrollTo("doctors")} className="transition-all duration-300 hover:translate-x-1 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 motion-reduce:transform-none motion-reduce:transition-none">
                    Đội ngũ bác sĩ
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => scrollTo("about")} className="transition-all duration-300 hover:translate-x-1 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 motion-reduce:transform-none motion-reduce:transition-none">
                    Về chúng tôi
                  </button>
                </li>
                <li>
                  <Link to="/login" className="inline-block transition-all duration-300 hover:translate-x-1 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 motion-reduce:transform-none motion-reduce:transition-none">
                    Đặt lịch hẹn
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="mb-6 font-bold text-slate-900">Dịch vụ</h4>
              <ul className="space-y-4 text-sm text-slate-500">
                <li>Khám tổng quát</li>
                <li>Trám răng thẩm mỹ</li>
                <li>Tẩy trắng răng</li>
                <li>Niềng răng chỉnh nha</li>
                <li>Cấy ghép Implant</li>
              </ul>
            </div>

            <div>
              <h4 className="mb-6 font-bold text-slate-900">Liên hệ</h4>
              <ul className="space-y-4 text-sm text-slate-500">
                <li className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-primary" />
                  1900-xxxx
                </li>
                <li className="flex items-start gap-3">
                  <Clock className="h-5 w-5 text-primary" />
                  <div>
                    <p>T2-T6: 8:00-20:00</p>
                    <p>T7: 8:00-17:00</p>
                    <p>CN: 8:00-12:00</p>
                  </div>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-4 border-t border-slate-100 pt-8 text-xs text-slate-400 md:flex-row">
            <p>
              © {new Date().getFullYear()} DentaCare. Tất cả quyền được bảo lưu.
            </p>
            <div className="flex gap-6">
              <Link to="/login" className="transition-all duration-300 hover:-translate-y-0.5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 motion-reduce:transform-none motion-reduce:transition-none">
                Điều khoản dịch vụ
              </Link>
              <Link to="/login" className="transition-all duration-300 hover:-translate-y-0.5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 motion-reduce:transform-none motion-reduce:transition-none">
                Chính sách bảo mật
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
