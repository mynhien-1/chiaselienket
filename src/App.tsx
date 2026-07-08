/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Home, Sparkles, BookOpen, LayoutList, Library, HelpCircle, 
  Settings, LogOut, Menu, X, ChevronRight, User, Search, Bell,
  PanelRightClose, PanelRightOpen, Globe, Moon, Sun, AlertTriangle, CloudRain, Trash2,
  GraduationCap
} from "lucide-react";

import { UserProfile, Document, Prompt, CalendarEvent } from "./types";
import { 
  fetchProfile, saveProfile, fetchDocuments, fetchPrompts, 
  fetchCalendarEvents, fetchServerStatus, addCalendarEvent, deleteDocument, restoreDocVersion
} from "./lib/api";

import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import AIConsultant from "./components/AIConsultant";
import TeachingWork from "./components/TeachingWork";
import ProfessionalWork from "./components/ProfessionalWork";
import KnowledgeCenter from "./components/KnowledgeCenter";
import PromptLibrary from "./components/PromptLibrary";
import SettingsView from "./components/Settings";
import ClassroomManagement from "./components/ClassroomManagement";

export default function App() {
  // Authentication & Onboarding states
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  // App Global Data State
  const [documents, setDocuments] = useState<Document[]>([]);
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([]);
  const [isSimulatedMode, setIsSimulatedMode] = useState(true);

  // Layout & UI States
  const [activeWorkspace, setActiveWorkspace] = useState<string>("home");
  const [workspaceExtraData, setWorkspaceExtraData] = useState<any>(null);
  const [showRightAssistant, setShowRightAssistant] = useState(false);
  const [rightAssistantInput, setRightAssistantInput] = useState("");
  const [rightAssistantLog, setRightAssistantLog] = useState<{sender: "user" | "ai", text: string}[]>([]);
  const [isRightAssistantLoading, setIsRightAssistantLoading] = useState(false);
  
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [globalSearchOpen, setGlobalSearchOpen] = useState(false);
  const [globalSearchQuery, setGlobalSearchQuery] = useState("");

  // Load initial global states on mount
  useEffect(() => {
    async function loadData() {
      try {
        // Fetch server connectivity and API key state
        const status = await fetchServerStatus();
        setIsSimulatedMode(status.mode === "Simulated AI Mode" || !status.hasApiKey);

        // Fetch user profile
        const userProf = await fetchProfile();
        // If there's an active session in local or server, skip login
        const savedSession = localStorage.getItem("ai_teacher_session");
        if (savedSession === "active" && userProf && userProf.name) {
          setProfile(userProf);
        }

        // Fetch data lists
        const docs = await fetchDocuments();
        setDocuments(docs);

        const prs = await fetchPrompts();
        setPrompts(prs);

        const cal = await fetchCalendarEvents();
        setCalendarEvents(cal);
      } catch (err) {
        console.error("Error booting application:", err);
      } finally {
        setAuthChecked(true);
      }
    }
    loadData();
  }, []);

  const handleLoginSuccess = async (newProfile: UserProfile) => {
    setProfile(newProfile);
    localStorage.setItem("ai_teacher_session", "active");
    await saveProfile(newProfile);
    
    // Fetch newly refreshed data for this user
    const docs = await fetchDocuments();
    setDocuments(docs);
    const prs = await fetchPrompts();
    setPrompts(prs);
    const cal = await fetchCalendarEvents();
    setCalendarEvents(cal);
  };

  const handleLogout = () => {
    if (confirm("Thầy cô có chắc chắn muốn đăng xuất khỏi ứng dụng?")) {
      setProfile(null);
      localStorage.removeItem("ai_teacher_session");
    }
  };

  const handleAddCalendarEvent = async (event: CalendarEvent) => {
    try {
      const savedEvent = await addCalendarEvent(event);
      setCalendarEvents((prev) => [...prev, savedEvent]);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveGeneratedDoc = (title: string, content: string, type: string) => {
    const newDoc: Document = {
      id: "doc_" + Date.now(),
      title,
      type: type as any,
      content,
      grade: profile?.grade || "Khối 2",
      book: profile?.books || "Kết nối tri thức",
      subject: "Tổng hợp",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      versions: []
    };
    setDocuments((prev) => [newDoc, ...prev]);
    alert(`Đã lưu tài liệu "${title}" thành công vào Thư viện cá nhân!`);
  };

  const handleRefreshDocuments = async () => {
    const docs = await fetchDocuments();
    setDocuments(docs);
  };

  const handleRefreshPrompts = async () => {
    const prs = await fetchPrompts();
    setPrompts(prs);
  };

  const handleRestoreVersion = async (id: string, versionId: string) => {
    try {
      const restored = await restoreDocVersion(id, versionId);
      setDocuments((prev) => prev.map((d) => (d.id === id ? restored : d)));
      alert("Khôi phục phiên bản lịch sử thành công!");
    } catch (err) {
      alert("Không thể khôi phục phiên bản này.");
    }
  };

  const handleQuickAction = (actionType: any) => {
    setWorkspaceExtraData(null);
    if (actionType === "ai-chat") {
      setActiveWorkspace("ai-consultant");
    } else if (actionType === "prompt") {
      setActiveWorkspace("prompts");
    } else if (actionType === "lesson-plan") {
      setActiveWorkspace("teaching");
      setWorkspaceExtraData({ activeSubTab: "lesson-plan", autoGenerate: true });
    } else if (actionType === "exam") {
      setActiveWorkspace("teaching");
      setWorkspaceExtraData({ activeSubTab: "exam", autoGenerate: true });
    } else if (actionType === "comments") {
      setActiveWorkspace("teaching");
      setWorkspaceExtraData({ activeSubTab: "comments", autoGenerate: true });
    } else if (actionType === "ppt") {
      setActiveWorkspace("teaching");
      setWorkspaceExtraData({ activeSubTab: "ppt", autoGenerate: true });
    }
  };

  // Right-hand Side context AI chatbot controller
  const handleSendRightAssistant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rightAssistantInput.trim()) return;

    const userMsg = { sender: "user" as const, text: rightAssistantInput };
    setRightAssistantLog((prev) => [...prev, userMsg]);
    setRightAssistantInput("");
    setIsRightAssistantLoading(true);

    try {
      // Lazy import standard api caller
      const { chatWithAI } = await import("./lib/api");
      const res = await chatWithAI(
        rightAssistantLog.map((m, i) => ({ id: i.toString(), sender: m.sender, text: m.text, timestamp: "" })),
        `Trợ giúp nhanh bên lề về Workspace: ${activeWorkspace}`
      );
      setRightAssistantLog((prev) => [...prev, { sender: "ai", text: res.text }]);
    } catch (err) {
      setRightAssistantLog((prev) => [...prev, { sender: "ai", text: "Xin lỗi thầy cô, kết nối AI đang bị gián đoạn." }]);
    } finally {
      setIsRightAssistantLoading(false);
    }
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-bold text-slate-400">Đang đồng bộ cơ sở dữ liệu chuyên môn...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  // Navigation Items list
  const navigationItems = [
    { id: "home", label: "Trang chủ", icon: <Home className="w-4 h-4" /> },
    { id: "classroom", label: "Quản lý Lớp học", icon: <GraduationCap className="w-4 h-4 text-teal-500" /> },
    { id: "teaching", label: "Soạn bài AI", icon: <BookOpen className="w-4 h-4 text-indigo-500" /> },
    { id: "ai-consultant", label: "Cố vấn AI", icon: <Sparkles className="w-4 h-4" /> },
    { id: "professional", label: "Công tác Chuyên môn", icon: <LayoutList className="w-4 h-4" /> },
    { id: "knowledge", label: "Trung tâm Tri thức", icon: <Library className="w-4 h-4" /> },
    { id: "prompts", label: "Kho Prompt", icon: <Sparkles className="w-4 h-4 text-amber-500" /> },
    { id: "settings", label: "Cài đặt Hệ thống", icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <div className={`min-h-screen flex ${darkMode ? "bg-slate-950 text-slate-100 dark" : "bg-slate-50 text-slate-800"} font-sans transition-colors duration-150`}>
      
      {/* 1. Left Sidebar Navigation Panel - Desktop */}
      <aside className={`hidden md:flex flex-col justify-between w-60 border-r shrink-0 z-20 ${darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}`}>
        <div className="p-6">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
              <Sparkles className="w-4.5 h-4.5" />
            </div>
            <div>
              <h1 className="text-sm font-black font-display tracking-tight text-slate-900 dark:text-white uppercase">AI hiểu giáo viên</h1>
              <span className="text-[9px] font-mono font-bold text-blue-600 uppercase bg-blue-50 px-1 rounded dark:bg-slate-800">v1.0 Ultimate</span>
            </div>
          </div>

          <nav className="space-y-1">
            {navigationItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveWorkspace(item.id);
                  setWorkspaceExtraData(null);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition ${
                  activeWorkspace === item.id
                    ? "bg-blue-600 text-white shadow-sm shadow-blue-600/10"
                    : `${darkMode ? "text-slate-400 hover:text-white hover:bg-slate-800" : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"}`
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Workspace bottom profile badge */}
        <div className={`p-4 border-t ${darkMode ? "border-slate-800" : "border-slate-100"}`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src={profile.avatarUrl || "https://api.dicebear.com/7.x/initials/svg?seed=Teacher"}
                alt="Avatar"
                className="w-8 h-8 rounded-full bg-slate-200"
              />
              <div className="min-w-0">
                <span className="text-xs font-bold text-slate-900 dark:text-white block truncate">{profile.name}</span>
                <span className="text-[10px] text-slate-400 block truncate">{profile.school}</span>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 transition cursor-pointer"
              title="Đăng xuất"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* 2. Mobile Responsive Drawer Menus */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 bg-black/50 z-30 md:hidden" onClick={() => setMobileMenuOpen(false)}>
          <aside className="w-64 h-full bg-white dark:bg-slate-900 p-6 flex flex-col justify-between" onClick={(e) => e.stopPropagation()}>
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
                    <Sparkles className="w-4.5 h-4.5" />
                  </div>
                  <h1 className="text-sm font-black font-display text-slate-900 dark:text-white uppercase">AI hiểu giáo viên</h1>
                </div>
                <button onClick={() => setMobileMenuOpen(false)}>
                  <X className="w-5 h-5 text-slate-500" />
                </button>
              </div>

              <nav className="space-y-1">
                {navigationItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveWorkspace(item.id);
                      setWorkspaceExtraData(null);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition ${
                      activeWorkspace === item.id
                        ? "bg-blue-600 text-white"
                        : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                ))}
              </nav>
            </div>

            <div className="border-t border-slate-100 dark:border-slate-800 pt-4">
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-xl transition cursor-pointer"
              >
                <LogOut className="w-4.5 h-4.5" />
                <span>Đăng xuất</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* 3. Main Workspace Container */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        
        {/* Top Header Bar */}
        <header className={`h-14 border-b px-6 flex items-center justify-between shrink-0 z-10 ${darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}`}>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="p-1 rounded-lg text-slate-600 hover:bg-slate-100 md:hidden cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Quick Context Path Badge */}
            <div className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <span className="font-bold text-slate-800 dark:text-white uppercase">{profile.school}</span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
              <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-[11px] text-slate-700 dark:text-slate-300">
                {profile.grade} • {profile.books}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Dark mode toggler inside header */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition cursor-pointer"
              title="Chuyển đổi giao diện"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Notification bell */}
            <div className="relative">
              <button className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition cursor-pointer">
                <Bell className="w-4 h-4" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500" />
              </button>
            </div>

            {/* Context Assistant toggle button */}
            <button
              onClick={() => setShowRightAssistant(!showRightAssistant)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                showRightAssistant 
                  ? "bg-blue-100 text-blue-700" 
                  : "bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 dark:text-slate-300"
              }`}
              title="Trợ giúp nhanh 24/7"
            >
              {showRightAssistant ? <PanelRightClose className="w-4 h-4" /> : <PanelRightOpen className="w-4 h-4" />}
              <span className="hidden md:inline">Trợ lý nhanh</span>
            </button>
          </div>
        </header>

        {/* Scrollable View Area */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          {activeWorkspace === "home" && (
            <Dashboard
              profile={profile}
              documents={documents}
              calendarEvents={calendarEvents}
              onNavigateToWorkspace={(ws, data) => {
                setActiveWorkspace(ws);
                if (data) setWorkspaceExtraData(data);
              }}
              onQuickAction={handleQuickAction}
              onAddCalendarEvent={handleAddCalendarEvent}
              onProfileUpdated={async (updated) => {
                setProfile(updated);
                try {
                  await saveProfile(updated);
                } catch (err) {
                  console.error("Lỗi khi lưu cập nhật hồ sơ:", err);
                }
              }}
            />
          )}

          {activeWorkspace === "classroom" && (
            <ClassroomManagement
              profile={profile}
            />
          )}

          {activeWorkspace === "ai-consultant" && (
            <AIConsultant
              profile={profile}
              initialQuery={workspaceExtraData?.query || ""}
              isSimulatedMode={isSimulatedMode}
              onSaveGeneratedDoc={handleSaveGeneratedDoc}
            />
          )}

          {activeWorkspace === "teaching" && (
            <TeachingWork
              profile={profile}
              activeSubTab={workspaceExtraData?.activeSubTab || "lesson-plan"}
              initialQuery={workspaceExtraData?.query || ""}
              openDocId={workspaceExtraData?.openDocId || ""}
              documents={documents}
              onDocumentCreated={handleRefreshDocuments}
              autoGenerate={workspaceExtraData?.autoGenerate}
            />
          )}

          {activeWorkspace === "professional" && (
            <ProfessionalWork
              profile={profile}
              activeSubTab={workspaceExtraData?.activeSubTab || "plan"}
              initialQuery={workspaceExtraData?.query || ""}
              openDocId={workspaceExtraData?.openDocId || ""}
              documents={documents}
              onDocumentCreated={handleRefreshDocuments}
            />
          )}

          {activeWorkspace === "knowledge" && (
            <KnowledgeCenter
              profile={profile}
              documents={documents}
              onDocumentSelected={(ws, docId) => {
                setActiveWorkspace(ws);
                setWorkspaceExtraData({ openDocId: docId });
              }}
              onRefreshDocuments={handleRefreshDocuments}
              onRestoreVersion={handleRestoreVersion}
            />
          )}

          {activeWorkspace === "prompts" && (
            <PromptLibrary
              profile={profile}
              prompts={prompts}
              onUsePrompt={(promptText) => {
                setActiveWorkspace("ai-consultant");
                setWorkspaceExtraData({ query: promptText });
              }}
              onRefreshPrompts={handleRefreshPrompts}
            />
          )}

          {activeWorkspace === "settings" && (
            <SettingsView
              profile={profile}
              isSimulatedMode={isSimulatedMode}
              onProfileUpdated={(updated) => setProfile(updated)}
              darkMode={darkMode}
              onToggleDarkMode={() => setDarkMode(!darkMode)}
            />
          )}
        </main>
      </div>

      {/* 4. Contextual Right Assistant Slider Panel */}
      {showRightAssistant && (
        <aside className={`w-80 border-l flex flex-col justify-between shrink-0 z-10 animate-fade-in ${darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"}`}>
          {/* Header */}
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-blue-600 animate-spin" />
              <h3 className="font-bold text-xs text-slate-800 dark:text-white uppercase font-display">Cố vấn nhanh</h3>
            </div>
            <button onClick={() => setShowRightAssistant(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Chat Logs */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
            {rightAssistantLog.length === 0 ? (
              <div className="text-center py-10 text-slate-400">
                <HelpCircle className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                <p className="font-medium">Hỏi nhanh Cố vấn AI bất kỳ lúc nào về các bước giảng dạy hiện hành.</p>
              </div>
            ) : (
              rightAssistantLog.map((m, i) => (
                <div key={i} className={`p-2.5 rounded-xl ${m.sender === "user" ? "bg-blue-600 text-white ml-6 text-right" : "bg-slate-50 dark:bg-slate-800 border border-slate-200/50 dark:border-slate-700 mr-6 text-left"}`}>
                  <p className="leading-relaxed font-sans">{m.text}</p>
                </div>
              ))
            )}

            {isRightAssistantLoading && (
              <div className="flex items-center gap-1.5 text-slate-400 font-medium">
                <div className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" />
                <div className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:0.2s]" />
                <div className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:0.4s]" />
              </div>
            )}
          </div>

          {/* Input field */}
          <form onSubmit={handleSendRightAssistant} className="p-3 border-t border-slate-100 dark:border-slate-800 flex gap-1.5">
            <input
              type="text"
              value={rightAssistantInput}
              onChange={(e) => setRightAssistantInput(e.target.value)}
              placeholder="Hỏi nhanh..."
              className="flex-1 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 outline-none"
            />
            <button
              type="submit"
              disabled={isRightAssistantLoading}
              className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg cursor-pointer"
            >
              Hỏi
            </button>
          </form>
        </aside>
      )}

    </div>
  );
}
