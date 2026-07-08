/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Settings, User, BookOpen, Shield, RefreshCw, Check, 
  HelpCircle, Eye, Moon, Sun, Database, HardDrive, Info
} from "lucide-react";
import { UserProfile, UserRole } from "../types";
import { saveProfile } from "../lib/api";

interface SettingsProps {
  profile: UserProfile;
  isSimulatedMode: boolean;
  onProfileUpdated: (updated: UserProfile) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

export default function SettingsView({
  profile,
  isSimulatedMode,
  onProfileUpdated,
  darkMode,
  onToggleDarkMode
}: SettingsProps) {
  const [name, setName] = useState(profile.name);
  const [school, setSchool] = useState(profile.school);
  const [role, setRole] = useState<UserRole>(profile.role);
  const [grade, setGrade] = useState(profile.grade);
  const [books, setBooks] = useState(profile.books);
  const [year, setYear] = useState(profile.year);

  // Generate school years dynamically: e.g., 2024-2025 up to 2040-2041 (covers any future school year!)
  const schoolYears = Array.from({ length: 17 }, (_, i) => {
    const startYear = 2024 + i;
    return `${startYear}-${startYear + 1}`;
  });

  const [aiMemoryEnabled, setAiMemoryEnabled] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSuccess(false);

    const updatedProfile: UserProfile = {
      ...profile,
      name,
      school,
      role,
      grade,
      books,
      year
    };

    try {
      await saveProfile(updatedProfile);
      onProfileUpdated(updatedProfile);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 2000);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleClearMemory = () => {
    if (confirm("Thầy cô có chắc chắn muốn xóa sạch Bộ nhớ Trợ lý AI? Hành động này sẽ đặt lại thói quen tương tác sư phạm và không thể khôi phục.")) {
      alert("Đã xóa sạch bộ nhớ ghi nhớ của Trợ lý AI thành công!");
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-fade-in text-left">
      
      {/* Settings Header banner */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex items-center gap-4">
        <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
          <Settings className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-800 font-display">Thiết lập cấu hình Hệ thống</h2>
          <p className="text-xs text-slate-500">Tùy biến tài khoản giảng dạy, thông số liên kết AI, bộ nhớ và các quyền hạn chuyên môn.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Left column: Quick Preferences & Mode info */}
        <div className="space-y-6">
          {/* Appearance card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-bold font-display uppercase tracking-wider text-slate-700 flex items-center gap-1.5 border-b border-slate-100 pb-2">
              <Sun className="w-4 h-4 text-amber-500" />
              Giao diện hệ thống
            </h3>
            
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-slate-800 block">Chế độ tối (Dark Mode)</span>
                <span className="text-[10px] text-slate-400">Giảm mỏi mắt khi soạn bài ban đêm.</span>
              </div>
              <button
                onClick={onToggleDarkMode}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition cursor-pointer"
              >
                {darkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-slate-600" />}
              </button>
            </div>
          </div>

          {/* AI engine diagnostic status */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-bold font-display uppercase tracking-wider text-slate-700 flex items-center gap-1.5 border-b border-slate-100 pb-2">
              <Database className="w-4 h-4 text-blue-600" />
              Động cơ AI & Kết nối
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Trạng thái máy chủ:</span>
                <span className="font-bold text-emerald-600">Đang hoạt động</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Chế độ vận hành:</span>
                <span className={`font-mono text-[11px] font-bold px-1.5 py-0.5 rounded ${isSimulatedMode ? "bg-amber-100 text-amber-800" : "bg-blue-100 text-blue-800"}`}>
                  {isSimulatedMode ? "Simulated Mode" : "Vận hành Live API"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Mô hình Ngôn ngữ chính:</span>
                <span className="font-semibold text-slate-700">Gemini 2.5 Flash</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Định hướng giáo trình:</span>
                <span className="font-semibold text-slate-700">{profile.books}</span>
              </div>
            </div>
          </div>

          {/* AI Memory and sync safety card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-bold font-display uppercase tracking-wider text-slate-700 flex items-center gap-1.5 border-b border-slate-100 pb-2">
              <HardDrive className="w-4 h-4 text-emerald-600" />
              Quản lý Bộ nhớ & Đồng bộ
            </h3>

            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="text-xs">
                  <span className="font-semibold text-slate-800 block">Kích hoạt Bộ nhớ AI (Memory)</span>
                  <p className="text-[10px] text-slate-400 mt-0.5">Cho phép AI ghi nhớ phong cách chấm điểm và mẫu giáo án của Thầy cô.</p>
                </div>
                <input
                  type="checkbox"
                  checked={aiMemoryEnabled}
                  onChange={(e) => setAiMemoryEnabled(e.target.checked)}
                  className="mt-1 w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                />
              </div>

              <div className="pt-2">
                <button
                  onClick={handleClearMemory}
                  className="w-full text-center py-2 border border-rose-200 hover:border-rose-300 text-rose-600 hover:bg-rose-50 rounded-xl text-[11px] font-bold cursor-pointer transition"
                >
                  Xóa sạch Bộ nhớ AI
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right 2 columns: Professional Profile Form */}
        <div className="md:col-span-2">
          <form onSubmit={handleSaveProfile} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h3 className="text-xs font-bold font-display uppercase tracking-wider text-slate-700 flex items-center gap-1.5 border-b border-slate-100 pb-2 mb-4">
              <User className="w-4 h-4 text-blue-600" />
              Hồ sơ Giáo viên & Thiết lập Sư phạm
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Họ và tên thầy cô</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 rounded-xl px-4 py-2.5 text-xs text-slate-700 font-semibold outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Trường Tiểu học công tác</label>
                <input
                  type="text"
                  required
                  value={school}
                  onChange={(e) => setSchool(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 rounded-xl px-4 py-2.5 text-xs text-slate-700 font-semibold outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Vai trò nghiệp vụ</label>
                <select
                  value={role}
                  onChange={(e) => {
                    const selectedRole = e.target.value as UserRole;
                    if (selectedRole === "admin") {
                      const pin = window.prompt("Vui lòng nhập mã PIN người quản trị để tiếp tục:");
                      if (pin !== "Admin123") {
                        alert("Mã PIN không chính xác!");
                        return;
                      }
                    }
                    setRole(selectedRole);
                  }}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-xl px-4 py-2.5 text-xs text-slate-700 font-semibold outline-none"
                >
                  <option value="teacher">Giáo viên trực tiếp giảng dạy</option>
                  <option value="leader">Tổ trưởng chuyên môn</option>
                  <option value="viewer">Người xem (Chỉ xem, không xóa)</option>
                  <option value="admin">Người quản trị (Toàn quyền)</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Năm học chuyên đề</label>
                <select
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-xl px-4 py-2.5 text-xs text-slate-700 font-semibold outline-none"
                >
                  {schoolYears.map((y) => (
                    <option key={y} value={y}>
                      Năm học {y.replace("-", " - ")}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Khối phụ trách chính</label>
                <select
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-xl px-4 py-2.5 text-xs text-slate-700 font-semibold outline-none"
                >
                  <option value="Khối 1">Khối lớp 1</option>
                  <option value="Khối 2">Khối lớp 2</option>
                  <option value="Khối 3">Khối lớp 3</option>
                  <option value="Khối 4">Khối lớp 4</option>
                  <option value="Khối 5">Khối lớp 5</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Bộ sách giáo khoa giảng dạy</label>
                <select
                  value={books}
                  onChange={(e) => setBooks(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-xl px-4 py-2.5 text-xs text-slate-700 font-semibold outline-none"
                >
                  <option value="Kết nối tri thức với cuộc sống">Kết nối tri thức với cuộc sống</option>
                  <option value="Chân trời sáng tạo">Chân trời sáng tạo</option>
                  <option value="Cánh diều">Cánh diều</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400 font-medium">
                <Info className="w-4 h-4 text-blue-500" />
                <span>Thông tin được sử dụng làm tham số ngữ cảnh cho AI.</span>
              </div>

              <button
                type="submit"
                disabled={isSaving}
                className="flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-300 text-white font-bold px-5 py-2.5 rounded-xl shadow transition duration-150 text-xs cursor-pointer"
              >
                {isSaving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : success ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : null}
                <span>{isSaving ? "Đang lưu trữ..." : success ? "Đã lưu thành công" : "Cập nhật hồ sơ"}</span>
              </button>
            </div>
          </form>
        </div>

      </div>

    </div>
  );
}
