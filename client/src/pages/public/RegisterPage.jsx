import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import DentaCareLogo from "../../components/Dentacarelogo";
import axiosInstance from "../../services/axiosInstance";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^\d{10}$/;

const initialFormData = {
  fullName: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
};

const validateField = (name, value, formData) => {
  const trimmedValue = value.trim();

  if (name === "fullName" && !trimmedValue) return "Vui lòng nhập họ và tên";

  if (name === "email") {
    if (!trimmedValue) return "Vui lòng nhập email";
    if (!emailPattern.test(trimmedValue)) return "Email không đúng định dạng";
  }

  if (name === "phone") {
    if (!trimmedValue) return "Vui lòng nhập số điện thoại";
    if (!phonePattern.test(trimmedValue)) return "Số điện thoại phải gồm 10 chữ số";
  }

  if (name === "password") {
    if (!value) return "Vui lòng nhập mật khẩu";
    if (value.length < 6) return "Mật khẩu phải có ít nhất 6 ký tự";
  }

  if (name === "confirmPassword") {
    if (!value) return "Vui lòng nhập lại mật khẩu";
    if (value !== formData.password) return "Mật khẩu xác nhận không khớp";
  }

  return "";
};

const RegisterPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState(initialFormData);

  const setFieldValue = (name, value) => {
    const nextFormData = { ...formData, [name]: value };
    setFormData(nextFormData);

    if (touched[name]) {
      setErrors((current) => ({
        ...current,
        [name]: validateField(name, value, nextFormData),
      }));
    }

    if (name === "password" && touched.confirmPassword) {
      setErrors((current) => ({
        ...current,
        confirmPassword: validateField("confirmPassword", nextFormData.confirmPassword, nextFormData),
      }));
    }
  };

  const handleBlur = (name) => {
    setTouched((current) => ({ ...current, [name]: true }));
    setErrors((current) => ({
      ...current,
      [name]: validateField(name, formData[name], formData),
    }));
  };

  const validateForm = () => {
    const nextErrors = Object.keys(initialFormData).reduce((result, field) => {
      result[field] = validateField(field, formData[field], formData);
      return result;
    }, {});

    setTouched({
      fullName: true,
      email: true,
      phone: true,
      password: true,
      confirmPassword: true,
    });
    setErrors(nextErrors);

    return !Object.values(nextErrors).some(Boolean);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error("Vui lòng kiểm tra lại thông tin đăng ký");
      return;
    }

    setLoading(true);
    try {
      await axiosInstance.post("/auth/register", {
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        password: formData.password,
      });
      toast.success("Đăng ký thành công! Vui lòng đăng nhập.");
      navigate("/login");
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Đăng ký thất bại. Vui lòng thử lại";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center overflow-hidden bg-[#F9FAFB] p-4">
      <section className="w-full max-w-[480px] rounded-[24px] border border-slate-100 bg-white px-8 py-12 shadow-sm md:px-12">
        <header className="mb-8 flex flex-col items-center text-center">
          <div className="mb-6">
            <DentaCareLogo />
          </div>
          <h1 className="mb-2 text-2xl font-bold text-[#1F2937]">Đăng ký tài khoản</h1>
          <p className="text-sm text-[#6B7280]">Tạo tài khoản mới để sử dụng dịch vụ của chúng tôi</p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div className="space-y-1.5">
            <label htmlFor="fullName" className="ml-0.5 text-sm font-semibold text-[#1F2937]">
              Họ và tên
            </label>
            <input
              id="fullName"
              type="text"
              placeholder="Nguyễn Văn A"
              value={formData.fullName}
              onChange={(e) => setFieldValue("fullName", e.target.value)}
              onBlur={() => handleBlur("fullName")}
              disabled={loading}
              aria-invalid={Boolean(errors.fullName)}
              className="w-full rounded-lg border border-[#E0E0E0] bg-white px-4 py-3 text-sm outline-none transition-all placeholder:text-gray-400 focus:border-[#358FA1] disabled:cursor-not-allowed disabled:bg-slate-50"
            />
            {errors.fullName && <p className="text-xs font-medium text-red-600">{errors.fullName}</p>}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="email" className="ml-0.5 text-sm font-semibold text-[#1F2937]">
              Email
            </label>
            <input
              id="email"
              type="email"
              placeholder="email@example.com"
              value={formData.email}
              onChange={(e) => setFieldValue("email", e.target.value)}
              onBlur={() => handleBlur("email")}
              disabled={loading}
              aria-invalid={Boolean(errors.email)}
              className="w-full rounded-lg border border-[#E0E0E0] bg-white px-4 py-3 text-sm outline-none transition-all placeholder:text-gray-400 focus:border-[#358FA1] disabled:cursor-not-allowed disabled:bg-slate-50"
            />
            {errors.email && <p className="text-xs font-medium text-red-600">{errors.email}</p>}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="phone" className="ml-0.5 text-sm font-semibold text-[#1F2937]">
              Số điện thoại
            </label>
            <input
              id="phone"
              type="tel"
              inputMode="numeric"
              placeholder="0901234567"
              value={formData.phone}
              onChange={(e) => setFieldValue("phone", e.target.value)}
              onBlur={() => handleBlur("phone")}
              disabled={loading}
              aria-invalid={Boolean(errors.phone)}
              className="w-full rounded-lg border border-[#E0E0E0] bg-white px-4 py-3 text-sm outline-none transition-all placeholder:text-gray-400 focus:border-[#358FA1] disabled:cursor-not-allowed disabled:bg-slate-50"
            />
            {errors.phone && <p className="text-xs font-medium text-red-600">{errors.phone}</p>}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="password" className="ml-0.5 text-sm font-semibold text-[#1F2937]">
              Mật khẩu
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Ít nhất 6 ký tự"
                value={formData.password}
                onChange={(e) => setFieldValue("password", e.target.value)}
                onBlur={() => handleBlur("password")}
                disabled={loading}
                aria-invalid={Boolean(errors.password)}
                className="w-full rounded-lg border border-[#E0E0E0] bg-white px-4 py-3 pr-10 text-sm outline-none transition-all placeholder:text-gray-400 focus:border-[#358FA1] disabled:cursor-not-allowed disabled:bg-slate-50"
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 transition-colors hover:text-[#358FA1]"
                onClick={() => setShowPassword((current) => !current)}
                disabled={loading}
                aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
            {errors.password && <p className="text-xs font-medium text-red-600">{errors.password}</p>}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="confirmPassword" className="ml-0.5 text-sm font-semibold text-[#1F2937]">
              Xác nhận mật khẩu
            </label>
            <div className="relative">
              <input
                id="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Nhập lại mật khẩu"
                value={formData.confirmPassword}
                onChange={(e) => setFieldValue("confirmPassword", e.target.value)}
                onBlur={() => handleBlur("confirmPassword")}
                disabled={loading}
                aria-invalid={Boolean(errors.confirmPassword)}
                className="w-full rounded-lg border border-[#E0E0E0] bg-white px-4 py-3 pr-10 text-sm outline-none transition-all placeholder:text-gray-400 focus:border-[#358FA1] disabled:cursor-not-allowed disabled:bg-slate-50"
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 transition-colors hover:text-[#358FA1]"
                onClick={() => setShowConfirmPassword((current) => !current)}
                disabled={loading}
                aria-label={showConfirmPassword ? "Ẩn mật khẩu xác nhận" : "Hiện mật khẩu xác nhận"}
              >
                {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
            {errors.confirmPassword && <p className="text-xs font-medium text-red-600">{errors.confirmPassword}</p>}
          </div>

          <button
            type="submit"
            className="mt-4 flex w-full items-center justify-center rounded-lg bg-[#358FA1] py-3.5 font-semibold text-white shadow-sm transition-all hover:brightness-105 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Đang xử lý...
              </>
            ) : (
              "Đăng ký"
            )}
          </button>
        </form>

        <footer className="mt-8 text-center">
          <p className="text-sm font-medium text-[#6B7280]">
            Đã có tài khoản?{" "}
            <Link to="/login" className="text-[#358FA1] transition-all hover:underline">
              Đăng nhập
            </Link>
          </p>
        </footer>
      </section>
    </main>
  );
};

export default RegisterPage;
