/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Sparkles, BookOpen, FileSpreadsheet, ClipboardCheck, Calendar, 
  ArrowRight, FileText, Plus, Bell, Clock, Compass, HelpCircle, 
  ChevronRight, CalendarDays, FileCheck, Presentation,
  Trash2, Edit2, Save, X, ListTodo, Check, GraduationCap
} from "lucide-react";
import { UserProfile, Document, CalendarEvent, AISuggestion, DocType } from "../types";

interface DashboardProps {
  profile: UserProfile;
  documents: Document[];
  calendarEvents: CalendarEvent[];
  onNavigateToWorkspace: (workspace: string, extraData?: any) => void;
  onQuickAction: (actionType: DocType | "ai-chat" | "prompt") => void;
  onAddCalendarEvent: (event: CalendarEvent) => void;
  onProfileUpdated: (updated: UserProfile) => void;
}

export default function Dashboard({
  profile,
  documents,
  calendarEvents,
  onNavigateToWorkspace,
  onQuickAction,
  onAddCalendarEvent,
  onProfileUpdated
}: DashboardProps) {
  const [newEventTitle, setNewEventTitle] = useState("");
  const [newEventType, setNewEventType] = useState<string>("meeting");
  const [customEventType, setCustomEventType] = useState("");
  const [newEventTime, setNewEventTime] = useState("");
  const [newEventDate, setNewEventDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [showEventForm, setShowEventForm] = useState(false);

  // Generate school years dynamically: e.g., 2024-2025 up to 2040-2041 (covers any future school year!)
  const schoolYears = Array.from({ length: 17 }, (_, i) => {
    const startYear = 2024 + i;
    return `${startYear}-${startYear + 1}`;
  });

  // Proactive AI Suggestions based on role
  const aiSuggestions: AISuggestion[] = profile.role === "leader" 
    ? [
        {
          id: "s1",
          title: "Sắp họp Tổ chuyên môn đột xuất?",
          description: "Tạo Biên bản sinh hoạt chuyên môn theo chuyên đề nghiên cứu bài học.",
          actionText: "Tạo biên bản họp",
          actionQuery: "Tạo biên bản họp tổ chuyên môn nghiên cứu bài học môn Toán",
        },
        {
          id: "s2",
          title: "Báo cáo tiến độ Giữa học kỳ",
          description: "Chuẩn bị báo cáo tóm tắt chất lượng giảng dạy toàn khối lớp.",
          actionText: "Tạo báo cáo",
          actionQuery: "Viết báo cáo đánh giá chất lượng dạy học giữa học kỳ 1 của tổ",
        },
        {
          id: "s3",
          title: "Lập ma trận đề kiểm tra Giữa kỳ",
          description: "AI thiết lập sẵn ma trận đặc tả đạt chuẩn theo thông tư 27.",
          actionText: "Tạo ma trận mẫu",
          actionQuery: "Tạo ma trận và đặc tả đề kiểm tra toán cuối học kỳ 1 lớp 2",
        }
      ]
    : [
        {
          id: "s1",
          title: "Chuẩn bị tiết dự giờ sắp tới",
          description: "Tạo giáo án tích hợp phương pháp STEM hoặc hoạt động trải nghiệm.",
          actionText: "Soạn giáo án",
          actionQuery: "Soạn giáo án tích hợp STEM bài Ki-lô-gam Toán lớp 2",
        },
        {
          id: "s2",
          title: "Thiết kế trò chơi PowerPoint khởi động",
          description: "Ý tưởng tổ chức hoạt động học thông qua chơi 5 phút đầu tiết.",
          actionText: "Tạo PowerPoint",
          actionQuery: "Ý tưởng slides PowerPoint trò chơi khởi động bài Ki-lô-gam lớp 2",
        },
        {
          id: "s3",
          title: "Nhận xét học sinh trong tuần",
          description: "Biên soạn nhận xét mẫu cá nhân hóa, ấm áp, thúc đẩy học sinh rụt rè.",
          actionText: "Viết nhận xét",
          actionQuery: "Viết nhận xét học sinh tiến bộ nhưng còn rụt rè môn Tiếng Việt",
        }
      ];

  // Weekly tasks types and initialization
  interface WeeklyTaskItem {
    id: string;
    title: string;
    done: boolean;
    desc?: string;
  }

  const getDefaultTasksForWeek = (week: number): WeeklyTaskItem[] => {
    switch (week) {
      case 1:
        return [
          { id: "w1_1", title: "Nhận lớp học, ổn định nề nếp và biên chế tổ", done: false, desc: "Sắp xếp chỗ ngồi học sinh, bầu ban cán sự tạm thời." },
          { id: "w1_2", title: "Phát sách giáo khoa và đồ dùng học tập", done: false, desc: "Kiểm tra sách giáo khoa, phân loại đồ dùng học tập của học sinh." }
        ];
      case 2:
        return [
          { id: "w2_1", title: "Khảo sát chất lượng đầu năm học", done: false, desc: "Kiểm tra khảo sát 2 môn Toán và Tiếng Việt lớp chủ nhiệm." },
          { id: "w2_2", title: "Lập danh sách học sinh cần hỗ trợ đặc biệt", done: false, desc: "Xác định học sinh nhận thức chậm hoặc có hoàn cảnh đặc biệt." }
        ];
      case 3:
        return [
          { id: "w3_1", title: "Họp phụ huynh học sinh đầu năm học", done: false, desc: "Thông qua kế hoạch giáo dục của nhà trường và lớp chủ nhiệm." },
          { id: "w3_2", title: "Xây dựng nội quy tự quản của học sinh", done: false, desc: "Xây dựng góc học tập sáng tạo và trang trí lớp." }
        ];
      case 4:
        return [
          { id: "w4_1", title: "Sinh hoạt chuyên môn tổ chuyên môn", done: false, desc: "Thống nhất nội dung giảng dạy và đổi mới phương pháp giảng dạy." },
          { id: "w4_2", title: "Hoàn thiện hồ sơ sổ sách đầu năm học", done: false, desc: "Cập nhật thông tin học sinh trên hệ thống CSDL ngành." }
        ];
      default:
        return [
          { id: `w${week}_1`, title: `Chuẩn bị giáo án giảng dạy Tuần ${week}`, done: false, desc: `Soạn và ký duyệt giáo án đầy đủ trước khi lên lớp.` },
          { id: `w${week}_2`, title: `Hoàn thiện nhận xét học sinh Tuần ${week}`, done: false, desc: `Ghi nhận xét đánh giá thường xuyên vào học bạ/sổ liên lạc.` }
        ];
    }
  };

  const [currentWeek, setCurrentWeek] = useState<number>(1);
  const [weeklyTasks, setWeeklyTasks] = useState<Record<number, WeeklyTaskItem[]>>(() => {
    const saved = localStorage.getItem("ai_teacher_weekly_tasks");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    
    // Initialize defaults for weeks 1 to 35
    const initial: Record<number, WeeklyTaskItem[]> = {};
    for (let w = 1; w <= 35; w++) {
      initial[w] = getDefaultTasksForWeek(w);
    }
    return initial;
  });

  const saveWeeklyTasks = (updated: Record<number, WeeklyTaskItem[]>) => {
    setWeeklyTasks(updated);
    localStorage.setItem("ai_teacher_weekly_tasks", JSON.stringify(updated));
  };

  const handleToggleWeeklyTask = (weekNum: number, taskId: string) => {
    const updatedTasks = (weeklyTasks[weekNum] || []).map((t) =>
      t.id === taskId ? { ...t, done: !t.done } : t
    );
    saveWeeklyTasks({ ...weeklyTasks, [weekNum]: updatedTasks });
  };

  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDesc, setNewTaskDesc] = useState("");

  const handleAddWeeklyTask = (weekNum: number) => {
    if (!newTaskTitle.trim()) return;
    const newTask: WeeklyTaskItem = {
      id: "task_" + Date.now(),
      title: newTaskTitle.trim(),
      desc: newTaskDesc.trim() || undefined,
      done: false,
    };
    const updatedTasks = [...(weeklyTasks[weekNum] || []), newTask];
    saveWeeklyTasks({ ...weeklyTasks, [weekNum]: updatedTasks });
    setNewTaskTitle("");
    setNewTaskDesc("");
  };

  const handleDeleteWeeklyTask = (weekNum: number, taskId: string) => {
    if (profile.role === "viewer") {
      alert("Bạn đang ở chế độ Người xem, không có quyền thực hiện chức năng xóa!");
      return;
    }
    const updatedTasks = (weeklyTasks[weekNum] || []).filter((t) => t.id !== taskId);
    saveWeeklyTasks({ ...weeklyTasks, [weekNum]: updatedTasks });
  };

  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [editingDesc, setEditingDesc] = useState("");

  const startEditingTask = (task: WeeklyTaskItem) => {
    setEditingTaskId(task.id);
    setEditingTitle(task.title);
    setEditingDesc(task.desc || "");
  };

  const handleSaveEditTask = (weekNum: number, taskId: string) => {
    if (!editingTitle.trim()) return;
    const updatedTasks = (weeklyTasks[weekNum] || []).map((t) =>
      t.id === taskId ? { ...t, title: editingTitle.trim(), desc: editingDesc.trim() || undefined } : t
    );
    saveWeeklyTasks({ ...weeklyTasks, [weekNum]: updatedTasks });
    setEditingTaskId(null);
  };

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventTitle.trim()) return;
    const finalType = newEventType === "other" ? (customEventType.trim() || "Khác") : newEventType;
    const newEvent: CalendarEvent = {
      id: "c_" + Date.now(),
      title: newEventTitle,
      date: newEventDate,
      time: newEventTime || undefined,
      type: finalType,
    };
    onAddCalendarEvent(newEvent);
    setNewEventTitle("");
    setNewEventTime("");
    setCustomEventType("");
    setNewEventDate(new Date().toISOString().split("T")[0]);
    setShowEventForm(false);
  };

  const getEventBadgeClass = (type: string) => {
    switch (type) {
      case "meeting": return "bg-blue-100 text-blue-700";
      case "class": return "bg-emerald-100 text-emerald-700";
      case "deadline": return "bg-rose-100 text-rose-700";
      case "event": return "bg-amber-100 text-amber-700";
      default: return "bg-pink-100 text-pink-700 dark:bg-pink-950/40 dark:text-pink-300 border border-pink-200/40";
    }
  };

  const getEventBadgeLabel = (type: string) => {
    switch (type) {
      case "meeting": return "Họp tổ";
      case "class": return "Dự giờ";
      case "deadline": return "Hạn chót";
      case "event": return "Sự kiện";
      default: return type;
    }
  };

  return (
    <div className="space-y-8 animate-fade-in text-left">
      {/* 1. Profile Welcome Banner */}
      <div className="bg-pink-50 dark:bg-rose-950/20 border border-pink-100 dark:border-rose-900/30 text-blue-900 dark:text-blue-100 rounded-2xl p-5 md:p-6 shadow-sm relative overflow-hidden">
        {/* Decorative elements with soft tones */}
        <div className="absolute right-0 bottom-0 w-48 h-48 bg-pink-200/20 dark:bg-pink-900/10 rounded-full translate-x-10 translate-y-10 blur-xl" />
        <div className="absolute right-20 top-[-20px] w-24 h-24 bg-blue-200/20 dark:bg-blue-900/10 rounded-full blur-lg" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5 flex-1">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-pink-100 dark:bg-pink-900/30 text-blue-800 dark:text-blue-200 text-[11px] font-bold border border-pink-200/40">
              <Sparkles className="w-3 h-3 text-pink-500 animate-pulse" />
              Xin chào {profile.role === "leader" ? "Tổ trưởng" : "Thầy/Cô"} chuyên môn
            </span>
            <h1 className="text-xl md:text-2xl font-black font-display tracking-tight text-blue-900 dark:text-blue-200">
              Cô {profile.name}
            </h1>
            <div className="pt-1">
              <button
                onClick={() => onNavigateToWorkspace("classroom")}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-teal-600 hover:bg-teal-500 text-white font-bold text-[11px] rounded-xl shadow-md shadow-teal-600/15 active:scale-95 transition cursor-pointer"
              >
                <GraduationCap className="w-3.5 h-3.5" />
                Vào Quản lý Lớp chủ nhiệm của Cô →
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-5 gap-y-2 bg-white/60 dark:bg-slate-900/40 rounded-xl p-3.5 text-xs border border-pink-200/30 dark:border-rose-900/20 shrink-0 md:min-w-[260px]">
            <div>
              <span className="text-blue-700/70 dark:text-blue-300/60 text-[10px] block font-semibold">Đơn vị công tác</span>
              <strong className="font-bold text-blue-900 dark:text-blue-100 text-xs block truncate max-w-[150px]" title={profile.school}>{profile.school}</strong>
            </div>
            <div>
              <span className="text-blue-700/70 dark:text-blue-300/60 text-[10px] block font-semibold">Khối lớp chính</span>
              <strong className="font-bold text-blue-900 dark:text-blue-100 text-xs block">{profile.grade}</strong>
            </div>
            <div>
              <span className="text-blue-700/70 dark:text-blue-300/60 text-[10px] block font-semibold">Bộ sách dạy</span>
              <strong className="font-bold text-blue-900 dark:text-blue-100 text-xs block truncate max-w-[150px]" title={profile.books}>{profile.books}</strong>
            </div>
            <div>
              <span className="text-blue-700/70 dark:text-blue-300/60 text-[10px] block font-semibold">Năm học chuyên môn</span>
              <select
                value={profile.year}
                onChange={(e) => {
                  const updated = { ...profile, year: e.target.value };
                  onProfileUpdated(updated);
                }}
                className="font-bold text-blue-950 dark:text-blue-50 bg-white/75 dark:bg-slate-800/80 border border-pink-200/50 dark:border-rose-900/40 rounded-lg px-2 py-0.5 mt-0.5 text-xs outline-none cursor-pointer hover:bg-white dark:hover:bg-slate-800 transition shadow-xs focus:ring-1 focus:ring-pink-400"
              >
                {schoolYears.map((y) => (
                  <option key={y} value={y} className="text-slate-800 dark:text-slate-200">
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Quick Actions */}
      <div>
        <h2 className="text-base font-bold text-slate-800 dark:text-white font-display mb-4 flex items-center gap-2">
          <Compass className="w-5 h-5 text-indigo-600 animate-pulse" />
          Phím tắt Tạo nhanh trong 3 bước
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          
          {/* Item 1: Tạo Giáo án */}
          <button
            onClick={() => onQuickAction("lesson-plan")}
            id="quick-lesson-btn"
            className="group flex flex-col items-center justify-center p-5 rounded-2xl bg-gradient-to-br from-indigo-600 via-indigo-650 to-violet-700 hover:from-indigo-500 hover:to-violet-600 shadow-sm hover:shadow-lg hover:shadow-indigo-500/20 hover:-translate-y-1 transition-all duration-300 text-center cursor-pointer active:scale-95 border border-white/10"
          >
            <div className="w-16 h-16 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 flex items-center justify-center relative mb-2.5 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3 shadow-inner">
              <span className="text-3xl filter drop-shadow">📚</span>
              {/* Floating micro glassmorphic lucide badge */}
              <div className="absolute -top-1 -right-1 w-6 h-6 rounded-lg bg-indigo-500/80 backdrop-blur-sm border border-white/30 flex items-center justify-center shadow-md text-white">
                <BookOpen className="w-3.5 h-3.5" />
              </div>
            </div>
            <span className="text-xs font-bold text-white tracking-wide drop-shadow-sm leading-tight">Tạo Giáo án</span>
          </button>

          {/* Item 2: Tạo Đề thi & Ma trận */}
          <button
            onClick={() => onQuickAction("exam")}
            id="quick-exam-btn"
            className="group flex flex-col items-center justify-center p-5 rounded-2xl bg-gradient-to-br from-indigo-700 via-violet-650 to-purple-750 hover:from-indigo-600 hover:to-purple-650 shadow-sm hover:shadow-lg hover:shadow-indigo-500/20 hover:-translate-y-1 transition-all duration-300 text-center cursor-pointer active:scale-95 border border-white/10"
          >
            <div className="w-16 h-16 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 flex items-center justify-center relative mb-2.5 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3 shadow-inner">
              <span className="text-3xl filter drop-shadow">📝</span>
              {/* Floating micro glassmorphic lucide badge */}
              <div className="absolute -top-1 -right-1 w-6 h-6 rounded-lg bg-indigo-500/80 backdrop-blur-sm border border-white/30 flex items-center justify-center shadow-md text-white">
                <FileSpreadsheet className="w-3.5 h-3.5" />
              </div>
            </div>
            <span className="text-xs font-bold text-white tracking-wide drop-shadow-sm leading-tight">Tạo Đề & Ma trận</span>
          </button>

          {/* Item 3: Nhận xét học sinh */}
          <button
            onClick={() => onQuickAction("comments")}
            id="quick-comments-btn"
            className="group flex flex-col items-center justify-center p-5 rounded-2xl bg-gradient-to-br from-violet-600 via-indigo-650 to-indigo-700 hover:from-violet-500 hover:to-indigo-600 shadow-sm hover:shadow-lg hover:shadow-indigo-500/20 hover:-translate-y-1 transition-all duration-300 text-center cursor-pointer active:scale-95 border border-white/10"
          >
            <div className="w-16 h-16 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 flex items-center justify-center relative mb-2.5 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3 shadow-inner">
              <span className="text-3xl filter drop-shadow">👩‍🎓</span>
              {/* Floating micro glassmorphic lucide badge */}
              <div className="absolute -top-1 -right-1 w-6 h-6 rounded-lg bg-indigo-500/80 backdrop-blur-sm border border-white/30 flex items-center justify-center shadow-md text-white">
                <ClipboardCheck className="w-3.5 h-3.5" />
              </div>
            </div>
            <span className="text-xs font-bold text-white tracking-wide drop-shadow-sm leading-tight">Nhận xét học sinh</span>
          </button>

          {/* Item 4: Bài giảng PPT AI */}
          <button
            onClick={() => onQuickAction("ppt")}
            id="quick-ppt-btn"
            className="group flex flex-col items-center justify-center p-5 rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-blue-700 hover:from-indigo-500 hover:to-blue-600 shadow-sm hover:shadow-lg hover:shadow-indigo-500/20 hover:-translate-y-1 transition-all duration-300 text-center cursor-pointer active:scale-95 border border-white/10"
          >
            <div className="w-16 h-16 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 flex items-center justify-center relative mb-2.5 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3 shadow-inner">
              <span className="text-3xl filter drop-shadow">📽️</span>
              {/* Floating micro glassmorphic lucide badge */}
              <div className="absolute -top-1 -right-1 w-6 h-6 rounded-lg bg-indigo-500/80 backdrop-blur-sm border border-white/30 flex items-center justify-center shadow-md text-white">
                <Presentation className="w-3.5 h-3.5" />
              </div>
            </div>
            <span className="text-xs font-bold text-white tracking-wide drop-shadow-sm leading-tight">Bài giảng PPT AI</span>
          </button>

          {/* Item 5: Kho Prompt */}
          <button
            onClick={() => onQuickAction("prompt")}
            id="quick-prompt-btn"
            className="group flex flex-col items-center justify-center p-5 rounded-2xl bg-gradient-to-br from-purple-600 via-indigo-600 to-indigo-750 hover:from-purple-500 hover:to-indigo-650 shadow-sm hover:shadow-lg hover:shadow-indigo-500/20 hover:-translate-y-1 transition-all duration-300 text-center cursor-pointer active:scale-95 border border-white/10"
          >
            <div className="w-16 h-16 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 flex items-center justify-center relative mb-2.5 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3 shadow-inner">
              <span className="text-3xl filter drop-shadow">💡</span>
              {/* Floating micro glassmorphic lucide badge */}
              <div className="absolute -top-1 -right-1 w-6 h-6 rounded-lg bg-indigo-500/80 backdrop-blur-sm border border-white/30 flex items-center justify-center shadow-md text-white">
                <Sparkles className="w-3.5 h-3.5" />
              </div>
            </div>
            <span className="text-xs font-bold text-white tracking-wide drop-shadow-sm leading-tight">Kho Prompt AI</span>
          </button>

        </div>
      </div>

      {/* 3. Main Split Section */}
      <div className="space-y-8">
        {/* Left 2 Columns: Today tasks and AI Proactive Recommendations */}
        <div className="space-y-8">
          {/* Weekly Tasks (Hồng Cánh Sen Theme) */}
          <div className="bg-gradient-to-b from-white to-pink-50/10 dark:from-slate-900 dark:to-pink-950/5 rounded-2xl border border-pink-200 dark:border-pink-900/40 shadow-sm overflow-hidden">
            {/* Header with "Hồng Cánh Sen" theme */}
            <div className="bg-gradient-to-r from-pink-500 via-rose-500 to-pink-600 p-4 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md">
              <div className="flex items-center gap-2">
                <div className="bg-white/20 p-2 rounded-xl backdrop-blur-sm">
                  <ListTodo className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-base tracking-wide font-display">
                    Công việc hàng tuần
                  </h3>
                  <p className="text-[10px] text-pink-100/90 font-medium font-sans">
                    Kế hoạch tự điền & theo dõi chi tiết từ Tuần 1 đến Tuần 35
                  </p>
                </div>
              </div>

              {/* Quick week selector dropdown */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-pink-100 font-semibold whitespace-nowrap">Chọn nhanh:</span>
                <select
                  value={currentWeek}
                  onChange={(e) => setCurrentWeek(Number(e.target.value))}
                  className="bg-white/15 backdrop-blur-md border border-white/25 rounded-lg px-2 py-1 text-xs font-bold text-white outline-none cursor-pointer hover:bg-white/25 transition"
                >
                  {Array.from({ length: 35 }, (_, i) => i + 1).map((w) => (
                    <option key={w} value={w} className="text-slate-800 font-semibold">
                      Tuần {w}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="p-5 space-y-5">
              {/* Horizontal Scroll Week Switcher */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Thanh chọn tuần nhanh</span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setCurrentWeek((w) => Math.max(1, w - 1))}
                      disabled={currentWeek === 1}
                      className="p-1 rounded-md hover:bg-pink-50 dark:hover:bg-slate-800 text-slate-500 disabled:opacity-30 disabled:hover:bg-transparent"
                      title="Tuần trước"
                    >
                      <ChevronRight className="w-4 h-4 rotate-180" />
                    </button>
                    <span className="text-xs font-bold text-pink-600 dark:text-pink-400 bg-pink-100/50 dark:bg-pink-950/30 px-2.5 py-0.5 rounded-md">
                      Tuần {currentWeek}/35
                    </span>
                    <button
                      onClick={() => setCurrentWeek((w) => Math.min(35, w + 1))}
                      disabled={currentWeek === 35}
                      className="p-1 rounded-md hover:bg-pink-50 dark:hover:bg-slate-800 text-slate-500 disabled:opacity-30 disabled:hover:bg-transparent"
                      title="Tuần sau"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-pink-200 scrollbar-track-transparent">
                  {Array.from({ length: 35 }, (_, i) => i + 1).map((w) => {
                    const isSelected = w === currentWeek;
                    const taskCount = (weeklyTasks[w] || []).length;
                    const completedCount = (weeklyTasks[w] || []).filter(t => t.done).length;
                    const isFullyDone = taskCount > 0 && completedCount === taskCount;

                    return (
                      <button
                        key={w}
                        onClick={() => setCurrentWeek(w)}
                        className={`flex-shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold transition duration-150 flex items-center gap-1.5 ${
                          isSelected
                            ? "bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-sm shadow-pink-500/20 font-bold"
                            : "bg-slate-100 dark:bg-slate-800 hover:bg-pink-50 dark:hover:bg-pink-950/20 text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60"
                        }`}
                      >
                        <span>Tuần {w}</span>
                        {taskCount > 0 && (
                          <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[9px] ${
                            isSelected 
                              ? "bg-white text-pink-600 font-bold" 
                              : isFullyDone
                                ? "bg-emerald-500 text-white font-bold"
                                : "bg-pink-500 text-white"
                          }`}>
                            {completedCount}/{taskCount}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Tasks List for current selected week */}
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-pink-100 dark:border-pink-950/30 pb-2">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <span className="w-1.5 h-3 bg-pink-500 rounded-sm"></span>
                    Danh sách việc cần làm Tuần {currentWeek}
                  </span>
                  <span className="text-[10px] text-slate-400">Nhấp vào tiêu đề để sửa</span>
                </div>

                {(!weeklyTasks[currentWeek] || weeklyTasks[currentWeek].length === 0) ? (
                  <div className="text-center py-8 px-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
                    <p className="text-xs text-slate-500">Chưa có công việc nào trong tuần này.</p>
                    <p className="text-[11px] text-slate-400 mt-1">Cô Nhiên hãy điền thêm các công việc chi tiết cần hoàn thành bên dưới!</p>
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                    {weeklyTasks[currentWeek].map((task) => {
                      const isEditing = editingTaskId === task.id;
                      return (
                        <div
                          key={task.id}
                          className={`flex items-start justify-between gap-3 p-3 rounded-xl transition duration-150 border ${
                            task.done 
                              ? "bg-slate-50/50 dark:bg-slate-900/30 border-slate-100 dark:border-slate-800/40 opacity-75" 
                              : "bg-white dark:bg-slate-900/80 border-slate-200/80 dark:border-slate-800 hover:border-pink-200 dark:hover:border-pink-900/30 shadow-xs"
                          }`}
                        >
                          <div className="flex items-start gap-3 flex-1">
                            <input
                              type="checkbox"
                              checked={task.done}
                              onChange={() => handleToggleWeeklyTask(currentWeek, task.id)}
                              className="mt-1 w-4 h-4 rounded text-pink-600 border-slate-300 focus:ring-pink-500 cursor-pointer accent-pink-600"
                            />
                            
                            {isEditing ? (
                              <div className="flex-1 space-y-2">
                                <input
                                  type="text"
                                  value={editingTitle}
                                  onChange={(e) => setEditingTitle(e.target.value)}
                                  className="w-full bg-slate-50 dark:bg-slate-850 border border-pink-300 rounded-lg px-3 py-1.5 text-xs text-slate-800 dark:text-white outline-none focus:ring-1 focus:ring-pink-500"
                                  placeholder="Tên công việc..."
                                  autoFocus
                                />
                                <input
                                  type="text"
                                  value={editingDesc}
                                  onChange={(e) => setEditingDesc(e.target.value)}
                                  className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-250 rounded-lg px-3 py-1 text-[11px] text-slate-500 dark:text-slate-400 outline-none focus:ring-1 focus:ring-pink-500"
                                  placeholder="Mô tả phụ (không bắt buộc)..."
                                />
                                <div className="flex items-center gap-1.5 pt-1">
                                  <button
                                    onClick={() => handleSaveEditTask(currentWeek, task.id)}
                                    className="px-2.5 py-1 bg-pink-600 hover:bg-pink-500 text-white rounded-md text-[10px] font-bold flex items-center gap-1 transition shadow-xs"
                                  >
                                    <Save className="w-3 h-3" />
                                    Lưu
                                  </button>
                                  <button
                                    onClick={() => setEditingTaskId(null)}
                                    className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-850 dark:hover:bg-slate-750 text-slate-600 dark:text-slate-300 rounded-md text-[10px] font-medium flex items-center gap-1 transition"
                                  >
                                    <X className="w-3 h-3" />
                                    Hủy
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="flex-1 cursor-pointer group" onClick={() => startEditingTask(task)}>
                                <h4 className={`text-xs md:text-sm font-semibold transition group-hover:text-pink-600 ${
                                  task.done ? "line-through text-slate-400 dark:text-slate-500 font-medium" : "text-slate-800 dark:text-slate-100"
                                }`}>
                                  {task.title}
                                </h4>
                                {task.desc && (
                                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{task.desc}</p>
                                )}
                              </div>
                            )}
                          </div>

                          {!isEditing && (
                            <div className="flex items-center gap-1 shrink-0 opacity-40 hover:opacity-100 transition-opacity">
                              <button
                                onClick={() => startEditingTask(task)}
                                className="p-1 rounded hover:bg-pink-50 dark:hover:bg-pink-950/20 text-slate-500 hover:text-pink-600 transition"
                                title="Sửa công việc"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteWeeklyTask(currentWeek, task.id)}
                                className="p-1 rounded hover:bg-pink-50 dark:hover:bg-pink-950/20 text-slate-500 hover:text-rose-600 transition"
                                title="Xóa"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Form to add new task */}
              <div className="bg-pink-50/40 dark:bg-pink-950/10 p-3.5 rounded-xl border border-pink-100 dark:border-pink-900/30 space-y-2">
                <span className="text-[11px] font-bold text-pink-700 dark:text-pink-300 block uppercase tracking-wider">
                  + Thêm công việc mới cho Tuần {currentWeek}
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div className="sm:col-span-2">
                    <input
                      type="text"
                      placeholder="Nhập tên công việc (ví dụ: Soạn giáo án tiếng việt)..."
                      value={newTaskTitle}
                      onChange={(e) => setNewTaskTitle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleAddWeeklyTask(currentWeek);
                      }}
                      className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-pink-400 focus:ring-1 focus:ring-pink-400 rounded-xl px-3 py-1.5 text-xs text-slate-800 dark:text-white outline-none transition shadow-xs"
                    />
                  </div>
                  <div>
                    <input
                      type="text"
                      placeholder="Ghi chú phụ (không bắt buộc)..."
                      value={newTaskDesc}
                      onChange={(e) => setNewTaskDesc(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleAddWeeklyTask(currentWeek);
                      }}
                      className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-pink-400 focus:ring-1 focus:ring-pink-400 rounded-xl px-3 py-1.5 text-xs text-slate-800 dark:text-white outline-none transition shadow-xs"
                    />
                  </div>
                </div>
                <div className="flex justify-end">
                  <button
                    onClick={() => handleAddWeeklyTask(currentWeek)}
                    disabled={!newTaskTitle.trim()}
                    className="px-3.5 py-1.5 bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500 disabled:from-slate-300 disabled:to-slate-300 disabled:cursor-not-allowed text-white font-bold text-xs rounded-xl flex items-center gap-1 shadow-sm shadow-pink-500/10 active:scale-95 transition-all"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Thêm Công việc
                  </button>
                </div>
              </div>

            </div>
          </div>


        </div>
      </div>
    </div>
  );
}
