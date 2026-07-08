/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Search, FileText, Trash2, Calendar, BookOpen, Clock, 
  ChevronRight, UploadCloud, Check, HelpCircle, History, RotateCcw
} from "lucide-react";
import { Document, DocType, UserProfile } from "../types";
import { deleteDocument, restoreDocVersion } from "../lib/api";

interface KnowledgeCenterProps {
  profile: UserProfile;
  documents: Document[];
  onDocumentSelected: (workspace: string, docId: string) => void;
  onRefreshDocuments: () => void;
  onRestoreVersion: (id: string, versionId: string) => void;
}

export default function KnowledgeCenter({
  profile,
  documents,
  onDocumentSelected,
  onRefreshDocuments,
  onRestoreVersion
}: KnowledgeCenterProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<string>("all");
  const [dragActive, setDragActive] = useState(false);
  const [selectedDocIdForHistory, setSelectedDocIdForHistory] = useState<string | null>(null);

  // Filter labels
  const filterOptions = [
    { value: "all", label: "Tất cả học liệu" },
    { value: "lesson-plan", label: "Giáo án AI" },
    { value: "exam", label: "Đề kiểm tra & Ma trận" },
    { value: "comments", label: "Nhận xét học sinh" },
    { value: "plan", label: "Kế hoạch sư phạm" },
    { value: "minutes", label: "Biên bản họp tổ" },
    { value: "report", label: "Báo cáo tiến độ" },
  ];

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUploadMock(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileUploadMock(e.target.files[0]);
    }
  };

  const handleFileUploadMock = (file: File) => {
    alert(`Đã nhận tập tin "${file.name}"! Trợ lý AI đang lập chỉ mục tài liệu tham khảo này vào cơ sở tri thức của Thầy/Cô.`);
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (profile.role === "viewer") {
      alert("Bạn đang ở chế độ Người xem, không có quyền thực hiện chức năng xóa!");
      return;
    }
    if (confirm("Thầy cô có chắc chắn muốn xóa tài liệu này khỏi thư viện?")) {
      await deleteDocument(id);
      onRefreshDocuments();
    }
  };

  // Filter documents based on query and type filter
  const filteredDocs = documents.filter((doc) => {
    const matchesSearch = doc.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (doc.subject && doc.subject.toLowerCase().includes(searchQuery.toLowerCase())) ||
                          (doc.book && doc.book.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesFilter = activeFilter === "all" || doc.type === activeFilter;
    return matchesSearch && matchesFilter;
  });

  const getDocBadgeClass = (type: string) => {
    switch (type) {
      case "lesson-plan": return "bg-blue-50 text-blue-700 border-blue-100";
      case "exam": return "bg-emerald-50 text-emerald-700 border-emerald-100";
      case "comments": return "bg-amber-50 text-amber-700 border-amber-100";
      case "plan": return "bg-indigo-50 text-indigo-700 border-indigo-100";
      case "minutes": return "bg-rose-50 text-rose-700 border-rose-100";
      case "report": return "bg-teal-50 text-teal-700 border-teal-100";
      default: return "bg-slate-50 text-slate-700 border-slate-100";
    }
  };

  const getDocTypeLabel = (type: string) => {
    switch (type) {
      case "lesson-plan": return "Giáo án AI";
      case "exam": return "Đề kiểm tra & Ma trận";
      case "comments": return "Nhận xét học sinh";
      case "plan": return "Kế hoạch sư phạm";
      case "minutes": return "Biên bản họp tổ";
      case "report": return "Báo cáo tiến độ";
      default: return "Học liệu khác";
    }
  };

  const selectedDocForHistory = documents.find(d => d.id === selectedDocIdForHistory);

  return (
    <div className="space-y-6 animate-fade-in text-left">
      
      {/* Search and Filters row */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-2.5 w-4.5 h-4.5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm kiếm giáo án, đề kiểm tra, báo cáo..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-lg outline-none transition font-medium"
          />
        </div>

        <div className="flex flex-wrap gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          {filterOptions.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setActiveFilter(opt.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
                activeFilter === opt.value
                  ? "bg-blue-600 text-white shadow-sm"
                  : "bg-slate-50 hover:bg-slate-100 text-slate-600"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 columns: List of documents */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <h3 className="font-bold text-slate-800 text-base mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-600" />
              Danh sách tài liệu học tập & công tác ({filteredDocs.length})
            </h3>

            {filteredDocs.length === 0 ? (
              <div className="text-center py-12 rounded-xl border border-dashed border-slate-200">
                <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3 animate-pulse" />
                <p className="text-xs text-slate-500 font-semibold">Thầy cô chưa lưu học liệu thuộc nhóm này.</p>
                <p className="text-[11px] text-slate-400 mt-0.5">Tạo tài liệu mới tại mục Công tác Chuyên môn.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredDocs.map((doc) => (
                  <div
                    key={doc.id}
                    onClick={() => {
                      // Toggle selected for history/version management
                      setSelectedDocIdForHistory(doc.id === selectedDocIdForHistory ? null : doc.id);
                    }}
                    className={`flex items-center justify-between py-4 group cursor-pointer hover:bg-slate-50/50 px-3 rounded-xl transition duration-150 ${doc.id === selectedDocIdForHistory ? "bg-blue-50/20 border border-blue-100" : "border border-transparent"}`}
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-sm font-bold text-slate-800 leading-normal line-clamp-1">{doc.title}</h4>
                        <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-400">
                          <span className={`px-1.5 py-0.5 rounded border ${getDocBadgeClass(doc.type)}`}>
                            {getDocTypeLabel(doc.type)}
                          </span>
                          <span>•</span>
                          <span>Môn {doc.subject || "Tổng hợp"}</span>
                          <span>•</span>
                          <span>Bộ sách {doc.book || "Kết nối tri thức"}</span>
                          <span>•</span>
                          <span className="flex items-center gap-1 font-mono">
                            <Clock className="w-3 h-3" />
                            {new Date(doc.updatedAt).toLocaleDateString("vi-VN")}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          let destWorkspace = "professional";
                          if (["plan", "minutes", "report"].includes(doc.type)) {
                            destWorkspace = "professional";
                          }
                          onDocumentSelected(destWorkspace, doc.id);
                        }}
                        className="text-[11px] font-semibold px-3 py-1.5 bg-slate-100 hover:bg-blue-600 hover:text-white rounded-lg text-slate-700 transition cursor-pointer"
                      >
                        Mở biên tập
                      </button>
                      <button
                        onClick={(e) => handleDelete(doc.id, e)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right 1 column: File Uploader & Version History controller */}
        <div className="space-y-6">
          
          {/* Version History Container */}
          {selectedDocForHistory ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <History className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-slate-800 text-sm font-display">Lịch sử phiên bản</h3>
              </div>
              <p className="text-[11px] text-slate-500 leading-normal font-medium">
                Tài liệu <strong>"{selectedDocForHistory.title}"</strong> được lưu vết tự động. Bấm nút khôi phục để phục hồi phiên bản trước:
              </p>

              <div className="space-y-3">
                {(!selectedDocForHistory.versions || selectedDocForHistory.versions.length === 0) ? (
                  <p className="text-xs text-slate-400 text-center py-4 italic">Chưa phát hiện phiên bản ghi đè trước đó.</p>
                ) : (
                  selectedDocForHistory.versions.map((ver) => (
                    <div key={ver.id} className="p-3 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-mono text-slate-400 block">{new Date(ver.createdAt).toLocaleTimeString("vi-VN")} • {new Date(ver.createdAt).toLocaleDateString("vi-VN")}</span>
                        <strong className="text-xs text-slate-700 font-semibold line-clamp-1">{ver.title}</strong>
                      </div>
                      <button
                        onClick={() => onRestoreVersion(selectedDocForHistory.id, ver.id)}
                        className="p-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition cursor-pointer flex items-center gap-1 text-[10px] font-bold"
                        title="Khôi phục phiên bản này"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Khôi phục</span>
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : (
            /* Upload materials block - fully supports drag & drop */
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <h3 className="font-bold text-slate-800 text-sm font-display flex items-center gap-1.5">
                <UploadCloud className="w-4.5 h-4.5 text-blue-600" />
                Đưa tài liệu tham khảo lên hệ thống
              </h3>
              <p className="text-[11px] text-slate-500 leading-normal">
                Kéo thả các tài liệu định hướng chuyên môn của Bộ Giáo Dục, giáo án có sẵn hoặc sách tham khảo cá nhân để Trợ lý AI thấu hiểu phong cách sư phạm của thầy cô hơn.
              </p>

              <div
                className={`p-6 rounded-2xl border-2 border-dashed text-center transition ${
                  dragActive 
                    ? "border-blue-500 bg-blue-50/50" 
                    : "border-slate-200 bg-slate-50 hover:bg-slate-100/50"
                }`}
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
              >
                <input
                  type="file"
                  id="file-upload-input"
                  className="hidden"
                  onChange={handleFileChange}
                />
                <label htmlFor="file-upload-input" className="cursor-pointer space-y-2 block">
                  <UploadCloud className="w-8 h-8 text-blue-500 mx-auto" />
                  <p className="text-xs font-bold text-slate-700">Kéo thả tập tin vào đây</p>
                  <p className="text-[10px] text-slate-400">hoặc bấm vào để chọn từ thiết bị</p>
                  <p className="text-[9px] text-slate-400 uppercase font-mono">Hỗ trợ WORD, PDF, EXCEL, PPT, IMAGES</p>
                </label>
              </div>
            </div>
          )}

          {/* Guidelines box */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-850 text-white rounded-2xl p-5 shadow-sm space-y-2">
            <h4 className="text-xs font-bold font-display flex items-center gap-1">
              <HelpCircle className="w-4 h-4 text-blue-400" />
              Hướng dẫn Lập chỉ mục
            </h4>
            <p className="text-[10px] text-slate-300 leading-relaxed">
              Tất cả tài liệu lưu trữ tại Thư viện cá nhân đều được lưu trữ bảo mật riêng tư tuyệt đối trên hệ thống tài khoản của Thầy cô. AI chỉ truy xuất tài liệu khi Thầy cô đưa ra câu hỏi đối chiếu cụ thể.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
