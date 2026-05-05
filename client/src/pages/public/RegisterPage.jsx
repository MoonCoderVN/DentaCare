import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Loader2, User, Mail, Phone, Lock, Stethoscope } from "lucide-react";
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

const getPasswordStrength = (pw) => {
  if (!pw) return 0;
  let s = 0;
  if (pw.length >= 6) s++;
  if (pw.length >= 10) s++;
  if (/[A-Z]/.test(pw) || /[0-9]/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return s;
};
const strengthLabel = ["Quá yếu","Yếu","Trung bình","Mạnh","Rất mạnh"];
const strengthColor = ["bg-red-400","bg-orange-400","bg-yellow-400","bg-green-400","bg-emerald-500"];

const RegisterPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState(initialFormData);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const pwStrength = getPasswordStrength(formData.password);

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
    <div className="flex min-h-screen bg-background">
      {/* Left branding panel */}
      <div className="hidden lg:flex lg:w-[400px] lg:flex-col lg:items-center lg:justify-center lg:bg-primary lg:p-12">
        <div className="text-center text-white">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20">
            <Stethoscope className="h-8 w-8" />
          </div>
          <h2 className="mb-2 text-2xl font-bold">DentaCare</h2>
          <p className="text-sm leading-relaxed text-white/75">
            Đăng ký để đặt lịch khám, theo dõi lịch sử điều trị và nhận tư vấn nha khoa miễn phí.
          </p>
        </div>
      </div>

      {/* Right form panel */}
      <main className="flex flex-1 items-center justify-center p-6">
        <section className="w-full max-w-[420px]">
          <header className="mb-6 flex flex-col items-center text-center lg:items-start lg:text-left">
            <div className="mb-4 lg:hidden"><DentaCareLogo /></div>
            <h1 className="text-2xl font-bold text-foreground">Đăng ký tài khoản</h1>
            <p className="mt-1 text-sm text-muted-foreground">Tạo tài khoản mới để sử dụng dịch vụ của chúng tôi</p>
          </header>

          <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
            {/* Full name */}
            <div className="space-y-1">
              <label htmlFor="fullName" className="block text-sm font-semibold text-foreground">Họ và tên</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input id="fullName" type="text" placeholder="Nguyễn Văn A"
                  value={formData.fullName} onChange={e=>setFieldValue("fullName",e.target.value)} onBlur={()=>handleBlur("fullName")}
                  disabled={loading} aria-invalid={Boolean(errors.fullName)} className="field-input pl-10" />
              </div>
              {errors.fullName && <p className="text-xs text-destructive">{errors.fullName}</p>}
            </div>

            {/* Email */}
            <div className="space-y-1">
              <label htmlFor="email" className="block text-sm font-semibold text-foreground">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input id="email" type="email" placeholder="email@example.com"
                  value={formData.email} onChange={e=>setFieldValue("email",e.target.value)} onBlur={()=>handleBlur("email")}
                  disabled={loading} aria-invalid={Boolean(errors.email)} className="field-input pl-10" />
              </div>
              {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
            </div>

            {/* Phone */}
            <div className="space-y-1">
              <label htmlFor="phone" className="block text-sm font-semibold text-foreground">Số điện thoại</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input id="phone" type="tel" inputMode="numeric" placeholder="0901234567"
                  value={formData.phone} onChange={e=>setFieldValue("phone",e.target.value)} onBlur={()=>handleBlur("phone")}
                  disabled={loading} aria-invalid={Boolean(errors.phone)} className="field-input pl-10" />
              </div>
              {errors.phone && <p className="text-xs text-destructive">{errors.phone}</p>}
            </div>

            {/* Password */}
            <div className="space-y-1">
              <label htmlFor="password" className="block text-sm font-semibold text-foreground">Mật khẩu</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input id="password" type={showPassword?"text":"password"} placeholder="Ít nhất 6 ký tự"
                  value={formData.password} onChange={e=>setFieldValue("password",e.target.value)} onBlur={()=>handleBlur("password")}
                  disabled={loading} aria-invalid={Boolean(errors.password)} className="field-input pl-10 pr-10" />
                <button type="button" onClick={()=>setShowPassword(v=>!v)} disabled={loading}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={showPassword?"Ẩn mật khẩu":"Hiện mật khẩu"}>
                  {showPassword?<EyeOff className="h-4 w-4"/>:<Eye className="h-4 w-4"/>}
                </button>
              </div>
              {/* Password strength indicator */}
              {formData.password && (
                <div>
                  <div className="mt-1.5 flex gap-1">
                    {[1,2,3,4].map(i=>(
                      <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-300 ${i<=pwStrength?strengthColor[pwStrength-1]:"bg-border"}`} />
                    ))}
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {strengthLabel[pwStrength] || ""}
                  </p>
                </div>
              )}
              {errors.password && <p className="text-xs text-destructive">{errors.password}</p>}
            </div>

            {/* Confirm password */}
            <div className="space-y-1">
              <label htmlFor="confirmPassword" className="block text-sm font-semibold text-foreground">Xác nhận mật khẩu</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input id="confirmPassword" type={showConfirmPassword?"text":"password"} placeholder="Nhập lại mật khẩu"
                  value={formData.confirmPassword} onChange={e=>setFieldValue("confirmPassword",e.target.value)} onBlur={()=>handleBlur("confirmPassword")}
                  disabled={loading} aria-invalid={Boolean(errors.confirmPassword)} className="field-input pl-10 pr-10" />
                <button type="button" onClick={()=>setShowConfirmPassword(v=>!v)} disabled={loading}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={showConfirmPassword?"Ẩn mật khẩu":"Hiện mật khẩu"}>
                  {showConfirmPassword?<EyeOff className="h-4 w-4"/>:<Eye className="h-4 w-4"/>}
                </button>
              </div>
              {errors.confirmPassword && <p className="text-xs text-destructive">{errors.confirmPassword}</p>}
            </div>

            <button type="submit" className="btn-primary mt-1 w-full" disabled={loading}>
              {loading?<><Loader2 className="mr-2 h-4 w-4 animate-spin"/>Đang xử lý...</>:"Đăng ký"}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-muted-foreground">
            Đã có tài khoản?{" "}
            <Link to="/login" className="font-semibold text-primary hover:underline">Đăng nhập</Link>
          </p>
        </section>
      </main>
    </div>
  );
};

export default RegisterPage;

