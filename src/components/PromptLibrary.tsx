/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Sparkles, Search, Star, MessageSquare, Copy, Check, 
  BookOpen, FolderHeart, GraduationCap, Calendar, Compass
} from "lucide-react";
import { Prompt, UserProfile } from "../types";
import { togglePromptFavorite } from "../lib/api";

interface PromptLibraryProps {
  profile: UserProfile;
  prompts: Prompt[];
  onUsePrompt: (promptText: string) => void;
  onRefreshPrompts: () => void;
}

export default function PromptLibrary({
  profile,
  prompts,
  onUsePrompt,
  onRefreshPrompts
}: PromptLibraryProps) {
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const categories = [
    { value: "all", label: "Tất cả Prompt" },
    { value: "lesson", label: "Thiết kế bài dạy" },
    { value: "exam", label: "Đề thi & Ma trận" },
    { value: "comments", label: "Nhận xét học sinh" },
    { value: "professional", label: "Quản lý chuyên môn" },
    { value: "canva", label: "Trực quan Canva" },
    { value: "favorite", label: "Đã yêu thích" },
  ];

  const handleToggleFavorite = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await togglePromptFavorite(id);
      onRefreshPrompts();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCopy = (text: string, id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  // Filter prompts
  const filteredPrompts = prompts.filter((p) => {
    const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.content.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (activeCategory === "all") return matchesSearch;
    if (activeCategory === "favorite") return matchesSearch && p.isFavorite;
    return matchesSearch && p.category === activeCategory;
  });

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "lesson": return <BookOpen className="w-4 h-4 text-blue-500" />;
      case "exam": return <GraduationCap className="w-4 h-4 text-emerald-500" />;
      case "comments": return <Compass className="w-4 h-4 text-amber-500" />;
      case "professional": return <Calendar className="w-4 h-4 text-indigo-500" />;
      default: return <Sparkles className="w-4 h-4 text-rose-500" />;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in text-left">
      
      {/* Description header */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1 max-w-2xl">
          <h2 className="text-xl font-bold text-slate-800 font-display flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500 animate-pulse" />
            Thư viện Prompt mẫu chuẩn Sư phạm
          </h2>
          <p className="text-xs text-slate-500 leading-relaxed font-sans">
            Kho câu lệnh cao cấp được biên soạn chi tiết dành riêng cho chương trình Tiểu học Việt Nam. Giúp thầy cô khai thác tối đa trí tuệ nhân tạo, giải quyết trọn vẹn những công tác hành chính sư phạm phức tạp.
          </p>
        </div>

        <div className="relative shrink-0 w-full md:w-64">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm kiếm prompt..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-lg outline-none font-medium"
          />
        </div>
      </div>

      {/* Category filters */}
      <div className="flex flex-wrap gap-2 overflow-x-auto pb-1">
        {categories.map((c) => (
          <button
            key={c.value}
            onClick={() => setActiveCategory(c.value)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
              activeCategory === c.value
                ? "bg-blue-600 text-white shadow-sm"
                : "bg-white border border-slate-200 hover:bg-slate-50 text-slate-600"
            }`}
          >
            {c.value === "favorite" && "❤️ "}{c.label}
          </button>
        ))}
      </div>

      {/* Prompt Grid layout */}
      {filteredPrompts.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 shadow-sm">
          <Star className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-xs text-slate-400 font-semibold">Không tìm thấy mẫu câu lệnh phù hợp.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredPrompts.map((p) => (
            <div
              key={p.id}
              className="bg-white border border-slate-200 hover:border-blue-300 rounded-2xl p-5 shadow-sm hover:shadow-md transition duration-200 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                    {getCategoryIcon(p.category)}
                    <span>{p.title}</span>
                  </div>
                  
                  <button
                    onClick={(e) => handleToggleFavorite(p.id, e)}
                    className="p-1 rounded-full text-slate-400 hover:text-amber-500 hover:bg-amber-50 transition cursor-pointer"
                  >
                    <Star className={`w-4 h-4 ${p.isFavorite ? "fill-amber-400 text-amber-500" : "text-slate-400"}`} />
                  </button>
                </div>

                {/* Styled box displaying the prompt template */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-150 text-[11px] text-slate-600 font-mono leading-relaxed max-h-36 overflow-y-auto select-all">
                  {p.content}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100 mt-4">
                <button
                  onClick={(e) => handleCopy(p.content, p.id, e)}
                  className="p-2 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-500 hover:text-slate-700 transition cursor-pointer flex items-center gap-1 text-[11px] font-semibold"
                >
                  {copiedId === p.id ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedId === p.id ? "Đã sao chép" : "Sao chép Prompt"}</span>
                </button>
                <button
                  onClick={() => onUsePrompt(p.content)}
                  className="p-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white transition cursor-pointer flex items-center gap-1 text-[11px] font-bold shadow-sm"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Sử dụng cùng Cố vấn</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}
