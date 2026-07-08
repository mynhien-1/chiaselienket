/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { LogIn, BookOpen, GraduationCap, ShieldAlert, Sparkles, Check } from "lucide-react";
import { UserProfile, UserRole } from "../types";

interface LoginProps {
  onLoginSuccess: (profile: UserProfile) => void;
}

export default function Login({ onLoginSuccess }: LoginProps) {
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [step, setStep] = useState<"landing" | "form">("landing");
  const [formData, setFormData] = useState<UserProfile>({
    name: "",
    school: "",
    grade: "Khối 2",
    role: "teacher",
    year: "2025-2026",
    books: "Kết nối tri thức với cuộc sống",
  });

  const handleGoogleLoginMock = () => {
    setIsSigningIn(true);
    // Simulate short redirection/authentication
    setTimeout(() => {
      setIsSigningIn(false);
      setStep("form");
    }, 1200);
  };

  const handleOnboardingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.school.trim()) {
      alert("Vui lòng điền đầy đủ Họ tên và Trường công tác!");
      return;
    }
    // Set a mock avatar URL using initials
    const initials = formData.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
    const profileWithAvatar = {
      ...formData,
      avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(formData.name)}&backgroundColor=2563eb`,
      email: "mynhienbobeo@gmail.com"
    };
    onLoginSuccess(profileWithAvatar);
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 relative overflow-hidden font-sans">
      {/* Dynamic ambient backgrounds */}
      <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] rounded-full bg-blue-600/10 blur-[120px]" />
      <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] rounded-full bg-emerald-600/10 blur-[120px]" />

      <div className="w-full max-w-xl bg-slate-800/80 backdrop-blur-md rounded-2xl shadow-2xl border border-slate-700/50 p-8 relative z-10 animate-fade-in">
        {step === "landing" ? (
          <div className="text-center">
            {/* Elegant Branding Header */}
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/10 text-blue-400 rounded-full text-xs font-medium border border-blue-500/20 mb-6">
              <Sparkles className="w-3.5 h-3.5 animate-pulse" />
              <span>Version 1.0 Ultimate</span>
            </div>

            <h1 className="text-4xl font-extrabold text-white tracking-tight font-display mb-3">
              AI HIỂU GIÁO VIÊN
            </h1>
            <p className="text-slate-400 text-base max-w-md mx-auto mb-8">
              Nền tảng AI hỗ trợ toàn diện công tác dạy học & quản lý chuyên môn, được thiết kế riêng cho giáo viên và tổ trưởng chuyên môn Tiểu học Việt Nam.
            </p>

            {/* Core philosophy grid - 30s explanation */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left mb-8">
              <div className="p-4 rounded-xl bg-slate-700/30 border border-slate-700">
                <div className="w-8 h-8 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center mb-2">
                  <BookOpen className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-semibold text-white">Soạn Giáo Án & Đề Thi</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Tạo giáo án chuẩn GDPT 2018, ma trận đặc tả đề kiểm tra chính xác chỉ trong 2 phút.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-700/30 border border-slate-700">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-2">
                  <GraduationCap className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-semibold text-white">Viết Nhận Xét Sư Phạm</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Tổng hợp nhận xét Thông tư 27 cá nhân hóa, ấm áp, tránh lặp lại và mang tính động viên cao.
                </p>
              </div>
            </div>

            {/* Social Google Login Button */}
            <button
              onClick={handleGoogleLoginMock}
              disabled={isSigningIn}
              id="google-login-btn"
              className="w-full flex items-center justify-center gap-3 bg-white text-slate-800 hover:bg-slate-100 disabled:bg-slate-300 font-semibold py-3.5 px-6 rounded-xl shadow-lg transition duration-200 cursor-pointer active:scale-[0.98]"
            >
              {isSigningIn ? (
                <div className="w-5 h-5 border-2 border-slate-800 border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <LogIn className="w-5 h-5 text-blue-600" />
                  <span>Đăng nhập bằng Google Account</span>
                </>
              )}
            </button>

            <p className="text-[11px] text-slate-500 mt-4 text-center">
              Môi trường thử nghiệm AI Studio. Thông tin sẽ được đồng bộ và bảo mật riêng cho tài khoản của bạn.
            </p>
          </div>
        ) : (
          <div>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-white font-display mb-1">
                Thiết Lập Hồ Sơ Chuyên Môn
              </h2>
              <p className="text-sm text-slate-400">
                Hãy cung cấp các thông tin dưới đây để Trợ lý AI tối ưu hóa nội dung giáo án, đề kiểm tra chuẩn xác nhất cho khối lớp của thầy cô.
              </p>
            </div>

            <form onSubmit={handleOnboardingSubmit} className="space-y-4 text-left">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Họ và tên giáo viên <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Nguyễn Văn An"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-slate-700/50 border border-slate-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Trường Tiểu học công tác <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Trường Tiểu học Nguyễn Huệ"
                  value={formData.school}
                  onChange={(e) => setFormData({ ...formData, school: e.target.value })}
                  className="w-full bg-slate-700/50 border border-slate-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 outline-none transition"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Vai trò chuyên môn
                  </label>
                  <select
                    value={formData.role}
                    onChange={(e) => {
                      const selectedRole = e.target.value as UserRole;
                      if (selectedRole === "admin") {
                        const pin = window.prompt("Vui lòng nhập mã PIN người quản trị để tiếp tục:");
                        if (pin !== "Admin123") {
                          alert("Mã PIN không chính xác!");
                          return;
                        }
                      }
                      setFormData({ ...formData, role: selectedRole });
                    }}
                    className="w-full bg-slate-700/50 border border-slate-600 focus:border-blue-500 rounded-xl px-4 py-2.5 text-white outline-none transition"
                  >
                    <option value="teacher">Giáo viên</option>
                    <option value="leader">Tổ trưởng chuyên môn</option>
                    <option value="viewer">Người xem (Chỉ xem, không xóa)</option>
                    <option value="admin">Người quản trị (Toàn quyền)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Năm học hành chính
                  </label>
                  <select
                    value={formData.year}
                    onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                    className="w-full bg-slate-700/50 border border-slate-600 focus:border-blue-500 rounded-xl px-4 py-2.5 text-white outline-none transition"
                  >
                    <option value="2025-2026">2025 - 2026</option>
                    <option value="2026-2027">2026 - 2027</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Khối phụ trách chính
                  </label>
                  <select
                    value={formData.grade}
                    onChange={(e) => setFormData({ ...formData, grade: e.target.value })}
                    className="w-full bg-slate-700/50 border border-slate-600 focus:border-blue-500 rounded-xl px-4 py-2.5 text-white outline-none transition"
                  >
                    <option value="Khối 1">Khối 1</option>
                    <option value="Khối 2">Khối 2</option>
                    <option value="Khối 3">Khối 3</option>
                    <option value="Khối 4">Khối 4</option>
                    <option value="Khối 5">Khối 5</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Bộ sách đang giảng dạy
                  </label>
                  <select
                    value={formData.books}
                    onChange={(e) => setFormData({ ...formData, books: e.target.value })}
                    className="w-full bg-slate-700/50 border border-slate-600 focus:border-blue-500 rounded-xl px-4 py-2.5 text-white outline-none transition"
                  >
                    <option value="Kết nối tri thức với cuộc sống">Kết nối tri thức</option>
                    <option value="Chân trời sáng tạo">Chân trời sáng tạo</option>
                    <option value="Cánh diều">Cánh diều</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                id="submit-onboarding-btn"
                className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3 px-6 rounded-xl shadow-lg hover:shadow-blue-600/20 transition duration-200 cursor-pointer mt-4"
              >
                <Check className="w-5 h-5" />
                <span>Bắt đầu khám phá ứng dụng</span>
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
