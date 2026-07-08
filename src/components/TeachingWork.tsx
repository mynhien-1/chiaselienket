/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Sparkles, BookOpen, FileText, FileSpreadsheet, ClipboardCheck, 
  Download, Copy, Save, Check, RefreshCw, Send, Sliders, ArrowRight
} from "lucide-react";
import { UserProfile, Document, DocType } from "../types";
import { generateMaterial, saveDocument, fetchDocuments } from "../lib/api";

interface TeachingWorkProps {
  profile: UserProfile;
  activeSubTab?: string;
  initialQuery?: string;
  openDocId?: string;
  documents: Document[];
  onDocumentCreated: () => void;
  autoGenerate?: boolean;
}

export default function TeachingWork({
  profile,
  activeSubTab = "lesson-plan",
  initialQuery = "",
  openDocId = "",
  documents,
  onDocumentCreated,
  autoGenerate = false
}: TeachingWorkProps) {
  const [subTab, setSubTab] = useState<string>(activeSubTab);
  
  // States for inputs
  // 1. Lesson Plan
  const [lpLesson, setLpLesson] = useState("Bài 15: Ki-lô-gam (Tiết 1)");
  const [lpSubject, setLpSubject] = useState("Toán");
  const [lpPlanType, setLpPlanType] = useState("Giáo án ngày / Tiết học");
  const [lpDuration, setLpDuration] = useState("35 phút (1 tiết)");

  // 2. Exam
  const [exSubject, setExSubject] = useState("Toán");
  const [exExamType, setExExamType] = useState("Cuối học kỳ 1");
  const [exLevel, setExLevel] = useState("Cơ bản và Phân hóa nhẹ");
  const [exMcqCount, setExMcqCount] = useState(6);
  const [exEssayCount, setExEssayCount] = useState(3);

  // 3. Comments
  const [cmSubject, setCmSubject] = useState("Tiếng Việt");
  const [cmType, setCmType] = useState("Thường xuyên hàng tuần");
  const [cmStudentType, setCmStudentType] = useState("Tiếp thu nhanh nhưng rụt rè, ít phát biểu");
  const [cmKeyword, setCmKeyword] = useState("Khích lệ học sinh nói to, rèn chữ viết");

  // 4. PowerPoint
  const [pptLesson, setPptLesson] = useState("Bài 15: Ki-lô-gam (Tiết 1)");
  const [pptSubject, setPptSubject] = useState("Toán");
  const [pptSlideCount, setPptSlideCount] = useState(10);

  // Generation / Loading / Output States
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedText, setGeneratedText] = useState("");
  const [activeDocTitle, setActiveDocTitle] = useState("");
  const [refineInput, setRefineInput] = useState("");
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  // If initial doc is opened
  useEffect(() => {
    if (openDocId) {
      const doc = documents.find((d) => d.id === openDocId);
      if (doc) {
        setGeneratedText(doc.content);
        setActiveDocTitle(doc.title);
        // Switch subtab based on document type
        if (["lesson-plan", "exam", "comments", "ppt"].includes(doc.type)) {
          setSubTab(doc.type);
        }
      }
    }
  }, [openDocId, documents]);

  // If activeSubTab prop changes
  useEffect(() => {
    if (activeSubTab) {
      setSubTab(activeSubTab);
    }
  }, [activeSubTab]);

  const handleGenerate = async () => {
    setIsGenerating(true);
    setGeneratedText("");
    
    let type: "lesson-plan" | "exam" | "comments" | "ppt" = "lesson-plan";
    let options = {};
    let title = "";

    if (subTab === "lesson-plan") {
      type = "lesson-plan";
      options = { lesson: lpLesson, subject: lpSubject, planType: lpPlanType, duration: lpDuration };
      title = `Giáo án: Lớp ${profile.grade.replace("Khối ", "")} - ${lpSubject} - ${lpLesson}`;
    } else if (subTab === "exam") {
      type = "exam";
      options = { subject: exSubject, examType: exExamType, level: exLevel, mcqCount: exMcqCount, essayCount: exEssayCount };
      title = `Đề kiểm tra ${exExamType} môn ${exSubject} - Lớp ${profile.grade.replace("Khối ", "")}`;
    } else if (subTab === "comments") {
      type = "comments";
      options = { subject: cmSubject, commentType: cmType, studentType: cmStudentType, keyword: cmKeyword };
      title = `Mẫu nhận xét môn ${cmSubject} - Học sinh ${cmStudentType.split(",")[0]}`;
    } else if (subTab === "ppt") {
      type = "ppt";
      options = { lesson: pptLesson, subject: pptSubject, slideCount: pptSlideCount };
      title = `Dàn ý PowerPoint: ${pptSubject} - ${pptLesson}`;
    }

    setActiveDocTitle(title);

    try {
      const response = await generateMaterial(type, options);
      setGeneratedText(response.content);
    } catch (err) {
      console.error(err);
      setGeneratedText("Thầy cô ơi, máy chủ AI đang bận xử lý hoặc gặp trục trặc kỹ thuật. Vui lòng bấm thử lại nhé.");
    } finally {
      setIsGenerating(false);
    }
  };

  // Auto-generate if requested from quick action and subTab is synced
  useEffect(() => {
    if (autoGenerate && subTab === activeSubTab) {
      handleGenerate();
    }
  }, [autoGenerate, activeSubTab, subTab]);

  const handleRefine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refineInput.trim() || !generatedText) return;

    setIsGenerating(true);
    try {
      const response = await generateMaterial("knowledge-chat", {
        docTitle: activeDocTitle,
        docContent: generatedText,
        query: refineInput + ". Hãy viết lại tài liệu trên một cách hoàn chỉnh theo yêu cầu hiệu chỉnh này, giữ nguyên định dạng Markdown chuyên môn."
      });
      setGeneratedText(response.content);
      setRefineInput("");
    } catch (err) {
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyToClipboard = () => {
    navigator.clipboard.writeText(generatedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleSaveToWorkspace = async () => {
    if (!generatedText) return;

    let docType: DocType = "lesson-plan";
    if (subTab === "exam") docType = "exam";
    else if (subTab === "comments") docType = "comments";
    else if (subTab === "ppt") docType = "ppt";

    const newDoc: Document = {
      id: openDocId || "doc_" + Date.now(),
      title: activeDocTitle,
      type: docType,
      content: generatedText,
      grade: profile.grade,
      book: profile.books,
      subject: subTab === "lesson-plan" ? lpSubject : subTab === "exam" ? exSubject : subTab === "comments" ? cmSubject : pptSubject,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      versions: []
    };

    try {
      await saveDocument(newDoc);
      setSaved(true);
      onDocumentCreated();
      setTimeout(() => setSaved(false), 1500);
    } catch (err) {
      console.error(err);
    }
  };

  const handleExportWord = () => {
    // Elegant clean HTML export to MS Word format
    const title = activeDocTitle || "Tai_lieu_AI";
    const header = `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><title>${title}</title><style>
      body { font-family: 'Times New Roman', serif; line-height: 1.6; padding: 20px; color: #000; }
      h1 { font-size: 18pt; text-align: center; font-weight: bold; margin-bottom: 20px; }
      h2 { font-size: 14pt; font-weight: bold; margin-top: 15px; margin-bottom: 5px; }
      h3 { font-size: 12pt; font-weight: bold; margin-top: 10px; margin-bottom: 5px; }
      p, li { font-size: 11pt; margin-bottom: 6px; }
      table { border-collapse: collapse; width: 100%; margin: 15px 0; }
      table, th, td { border: 1px solid black; padding: 6px; text-align: left; }
      th { background-color: #f2f2f2; font-weight: bold; }
    </style></head><body>`;
    const footer = "</body></html>";
    
    // Convert markdown headings and tables simple regex replacements
    let htmlContent = generatedText
      .replace(/\r?\n/g, "<br>")
      .replace(/### (.*?)(?:<br>|$)/g, "<h3>$1</h3>")
      .replace(/#### (.*?)(?:<br>|$)/g, "<h4>$1</h4>")
      .replace(/## (.*?)(?:<br>|$)/g, "<h2>$1</h2>")
      .replace(/# (.*?)(?:<br>|$)/g, "<h1>$1</h1>")
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.*?)\*/g, "<em>$1</em>");

    // Replace Markdown tables with simple HTML tables if any
    const finalHTML = header + htmlContent + footer;
    const blob = new Blob([finalHTML], { type: "application/msword;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title.replace(/\s+/g, "_")}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const renderContentAsHtml = (text: string) => {
    return text.split("\n").map((line, i) => {
      if (line.startsWith("### ")) {
        return <h3 key={i} className="text-sm font-bold text-slate-800 mt-4 mb-2 font-display">{line.replace("### ", "")}</h3>;
      }
      if (line.startsWith("#### ")) {
        return <h4 key={i} className="text-[13px] font-bold text-slate-700 mt-3 mb-1.5 font-display">{line.replace("#### ", "")}</h4>;
      }
      if (line.startsWith("## ")) {
        return <h2 key={i} className="text-base font-bold text-slate-900 mt-5 mb-3 font-display border-b border-slate-100 pb-1">{line.replace("## ", "")}</h2>;
      }
      if (line.startsWith("# ")) {
        return <h1 key={i} className="text-lg font-black text-blue-800 mt-6 mb-4 font-display text-center">{line.replace("# ", "")}</h1>;
      }
      if (line.startsWith("- ") || line.startsWith("* ")) {
        return <li key={i} className="text-[11px] text-slate-600 ml-4 list-disc mb-1 leading-relaxed">{line.substring(2)}</li>;
      }
      if (line.startsWith("1. ") || line.startsWith("2. ") || line.startsWith("3. ")) {
        return <li key={i} className="text-[11px] text-slate-600 ml-4 list-decimal mb-1 leading-relaxed">{line.substring(3)}</li>;
      }
      if (line.startsWith("> ")) {
        return <blockquote key={i} className="border-l-4 border-blue-500 bg-blue-50/50 p-2.5 text-[11px] italic text-slate-600 my-3 rounded">{line.replace("> ", "")}</blockquote>;
      }
      if (line.trim() === "---") {
        return <hr key={i} className="my-4 border-slate-100" />;
      }
      return <p key={i} className="text-[11px] text-slate-600 leading-relaxed mb-1.5 min-h-[4px]">{line}</p>;
    });
  };

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col lg:flex-row gap-6 animate-fade-in text-left">
      
      {/* Left Input Configuration Form */}
      <div className="w-full lg:w-[320px] bg-white border border-slate-200 rounded-2xl p-5 shadow-sm overflow-y-auto shrink-0 flex flex-col justify-between">
        <div className="space-y-5">
          {/* Internal subtab navigation */}
          <div className="bg-slate-100 p-1 rounded-xl grid grid-cols-2 gap-1 text-[11px] font-bold">
            <button
              onClick={() => { setSubTab("lesson-plan"); setGeneratedText(""); }}
              className={`py-2 px-1 rounded-lg text-center cursor-pointer transition ${subTab === "lesson-plan" ? "bg-white text-blue-700 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
            >
              📚 Giáo án AI
            </button>
            <button
              onClick={() => { setSubTab("exam"); setGeneratedText(""); }}
              className={`py-2 px-1 rounded-lg text-center cursor-pointer transition ${subTab === "exam" ? "bg-white text-blue-700 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
            >
              📝 Đề thi & Ma trận
            </button>
            <button
              onClick={() => { setSubTab("comments"); setGeneratedText(""); }}
              className={`py-2 px-1 rounded-lg text-center cursor-pointer transition ${subTab === "comments" ? "bg-white text-blue-700 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
            >
              ✍️ Nhận xét HS
            </button>
            <button
              onClick={() => { setSubTab("ppt"); setGeneratedText(""); }}
              className={`py-2 px-1 rounded-lg text-center cursor-pointer transition ${subTab === "ppt" ? "bg-white text-blue-700 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
            >
              🖥️ PowerPoint
            </button>
          </div>

          <div className="border-t border-slate-100 pt-3 space-y-4">
            {/* Conditional Form Inputs */}
            {subTab === "lesson-plan" && (
              <>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Môn học học đường</label>
                  <select
                    value={lpSubject}
                    onChange={(e) => setLpSubject(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-lg p-2.5 outline-none font-semibold text-slate-700"
                  >
                    <option value="Toán">Toán học</option>
                    <option value="Tiếng Việt">Tiếng Việt</option>
                    <option value="Hoạt động trải nghiệm">Hoạt động trải nghiệm</option>
                    <option value="Tự nhiên và Xã hội">Tự nhiên và Xã hội</option>
                    <option value="Đạo đức">Đạo đức</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Tên bài học cần soạn</label>
                  <input
                    type="text"
                    value={lpLesson}
                    onChange={(e) => setLpLesson(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-lg p-2.5 outline-none font-semibold text-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Mẫu giáo án mong muốn</label>
                  <select
                    value={lpPlanType}
                    onChange={(e) => setLpPlanType(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-lg p-2.5 outline-none font-semibold text-slate-700"
                  >
                    <option value="Giáo án ngày / Tiết học">Tiết học hằng ngày (Chuẩn 2345)</option>
                    <option value="Giáo án tích hợp STEM">Giáo án tích hợp STEM</option>
                    <option value="Giáo án thao giảng dự thi">Tiết dạy thao giảng / Dự thi giáo viên giỏi</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Thời lượng tiết học</label>
                  <input
                    type="text"
                    value={lpDuration}
                    onChange={(e) => setLpDuration(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-lg p-2.5 outline-none font-semibold text-slate-700"
                  />
                </div>
              </>
            )}

            {subTab === "exam" && (
              <>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Môn học thi cử</label>
                  <select
                    value={exSubject}
                    onChange={(e) => setExSubject(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none font-semibold text-slate-700"
                  >
                    <option value="Toán">Toán học</option>
                    <option value="Tiếng Việt">Tiếng Việt</option>
                    <option value="Lịch sử và Địa lý">Lịch sử và Địa lý</option>
                    <option value="Khoa học">Khoa học</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Kỳ kiểm tra hành chính</label>
                  <select
                    value={exExamType}
                    onChange={(e) => setExExamType(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none font-semibold text-slate-700"
                  >
                    <option value="Giữa học kỳ 1">Kiểm tra Giữa học kỳ I</option>
                    <option value="Cuối học kỳ 1">Kiểm tra Cuối học kỳ I</option>
                    <option value="Giữa học kỳ 2">Kiểm tra Giữa học kỳ II</option>
                    <option value="Cuối học kỳ 2">Kiểm tra Cuối học kỳ II</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Mức độ thử thách của đề</label>
                  <select
                    value={exLevel}
                    onChange={(e) => setExLevel(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none font-semibold text-slate-700"
                  >
                    <option value="Cơ bản và Phân hóa nhẹ">Cơ bản đạt chuẩn kiến thức kỹ năng</option>
                    <option value="Khá giỏi và Nâng cao">Phân hóa mạnh dành cho khối chuyên sâu</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Số câu TN</label>
                    <input
                      type="number"
                      value={exMcqCount}
                      onChange={(e) => setExMcqCount(parseInt(e.target.value) || 6)}
                      className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2 outline-none font-semibold text-slate-700"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Số câu Tự luận</label>
                    <input
                      type="number"
                      value={exEssayCount}
                      onChange={(e) => setExEssayCount(parseInt(e.target.value) || 3)}
                      className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2 outline-none font-semibold text-slate-700"
                    />
                  </div>
                </div>
              </>
            )}

            {subTab === "comments" && (
              <>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Môn học nhận xét</label>
                  <select
                    value={cmSubject}
                    onChange={(e) => setCmSubject(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none font-semibold text-slate-700"
                  >
                    <option value="Tiếng Việt">Tiếng Việt</option>
                    <option value="Toán">Toán học</option>
                    <option value="Đạo đức">Đạo đức</option>
                    <option value="Hoạt động trải nghiệm">Hoạt động trải nghiệm</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Kỳ hạn đánh giá học sinh</label>
                  <select
                    value={cmType}
                    onChange={(e) => setCmType(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none font-semibold text-slate-700"
                  >
                    <option value="Thường xuyên hàng tuần">Đánh giá thường xuyên hàng tuần/tháng</option>
                    <option value="Đánh giá Cuối học kỳ">Nhận xét tổng hợp Cuối học kỳ</option>
                    <option value="Đánh giá Cuối năm học">Nhận xét tổng hợp Cuối năm học</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Nhóm học sinh hướng tới</label>
                  <select
                    value={cmStudentType}
                    onChange={(e) => setCmStudentType(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none font-semibold text-slate-700"
                  >
                    <option value="Tiếp thu nhanh nhưng rụt rè, ít phát biểu">Học tốt nhưng rụt rè, thiếu tự tin</option>
                    <option value="Hiếu động nghịch ngợm chưa tập trung trong giờ">Học khá nhưng hiếu động, hay quên</option>
                    <option value="Tiếp thu chậm môn toán nhưng rất chăm chỉ viết chữ">Cần cố gắng rèn luyện, tiếp thu chậm</option>
                    <option value="Hoàn thành xuất sắc, năng nổ giúp đỡ bạn bè">Học sinh giỏi toàn diện, tích cực</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Gợi ý từ giáo viên</label>
                  <input
                    type="text"
                    value={cmKeyword}
                    onChange={(e) => setCmKeyword(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none font-semibold text-slate-700"
                  />
                </div>
              </>
            )}

            {subTab === "ppt" && (
              <>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Môn học bài giảng</label>
                  <select
                    value={pptSubject}
                    onChange={(e) => setPptSubject(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none font-semibold text-slate-700"
                  >
                    <option value="Toán">Toán học</option>
                    <option value="Tiếng Việt">Tiếng Việt</option>
                    <option value="Tự nhiên và Xã hội">Tự nhiên và Xã hội</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Tên bài giảng cần thiết kế</label>
                  <input
                    type="text"
                    value={pptLesson}
                    onChange={(e) => setPptLesson(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none font-semibold text-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Số lượng Slide mong muốn</label>
                  <input
                    type="number"
                    value={pptSlideCount}
                    onChange={(e) => setPptSlideCount(parseInt(e.target.value) || 10)}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none font-semibold text-slate-700"
                  />
                </div>
              </>
            )}
          </div>
        </div>

        <button
          onClick={handleGenerate}
          disabled={isGenerating}
          id="generate-material-btn"
          className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-300 text-white font-bold py-3 px-4 rounded-xl shadow-md transition duration-150 cursor-pointer text-xs mt-4"
        >
          {isGenerating ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : (
            <Sparkles className="w-4 h-4 animate-bounce" />
          )}
          <span>{isGenerating ? "AI đang lập nội dung..." : "Biên soạn cùng Trợ lý AI"}</span>
        </button>
      </div>

      {/* Right Output Viewer Column */}
      <div className="flex-1 bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col h-full shadow-sm">
        
        {/* Document view header */}
        <div className="px-6 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <FileText className="w-4 h-4 text-slate-400 shrink-0" />
            <h4 className="text-xs font-bold text-slate-700 truncate">{activeDocTitle || "Bản xem trước tài liệu AI"}</h4>
          </div>

          {generatedText && (
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={handleCopyToClipboard}
                className="p-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-800 transition cursor-pointer flex items-center gap-1 text-[10px] font-semibold"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Đã chép" : "Sao chép"}</span>
              </button>
              <button
                onClick={handleExportWord}
                className="p-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-800 transition cursor-pointer flex items-center gap-1 text-[10px] font-semibold"
              >
                <Download className="w-3.5 h-3.5 text-blue-600" />
                <span>Xuất Word</span>
              </button>
              <button
                onClick={handleSaveToWorkspace}
                className="p-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white transition cursor-pointer flex items-center gap-1 text-[10px] font-semibold shadow-sm"
              >
                {saved ? <Check className="w-3.5 h-3.5 text-white" /> : <Save className="w-3.5 h-3.5" />}
                <span>{saved ? "Đã lưu" : "Lưu vào Thư viện"}</span>
              </button>
            </div>
          )}
        </div>

        {/* Content Render Pane */}
        <div className="flex-1 overflow-y-auto p-8 bg-slate-50/50">
          {isGenerating ? (
            <div className="h-full flex flex-col items-center justify-center space-y-3">
              <div className="relative">
                <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center animate-spin">
                  <RefreshCw className="w-6 h-6" />
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-amber-400 rounded-full flex items-center justify-center text-[10px] text-slate-900 font-bold animate-bounce">
                  ✨
                </div>
              </div>
              <p className="text-xs font-bold text-slate-700 animate-pulse">Cố vấn AI đang phân tích dữ liệu...</p>
              <p className="text-[10px] text-slate-400 font-medium">Bản thảo giáo án và câu hỏi sẽ tự động xuất hiện sau vài giây.</p>
            </div>
          ) : generatedText ? (
            <div className="max-w-3xl mx-auto bg-white border border-slate-150 p-8 rounded-2xl shadow-sm space-y-1">
              {renderContentAsHtml(generatedText)}
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-6">
              <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
                <Sparkles className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-slate-800">Trình biên soạn học liệu AI</h4>
              <p className="text-xs text-slate-400 max-w-sm mt-1">
                Hãy lựa chọn các tùy chọn cấu hình bên trái và nhấp **Biên soạn cùng Trợ lý AI** để tạo giáo án, đề thi hoàn chỉnh.
              </p>
            </div>
          )}
        </div>

        {/* Bottom instruction/chat refinemet block */}
        {generatedText && (
          <form onSubmit={handleRefine} className="p-3 bg-slate-100 border-t border-slate-200 shrink-0 flex gap-2">
            <input
              type="text"
              value={refineInput}
              onChange={(e) => setRefineInput(e.target.value)}
              placeholder="Nhập yêu cầu hiệu chỉnh (ví dụ: 'Hãy bổ sung trò chơi ô chữ ở bước khởi động', 'Thêm 2 câu hỏi khó'...)"
              className="flex-1 bg-white border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 rounded-xl px-4 py-2 text-xs outline-none"
              disabled={isGenerating}
            />
            <button
              type="submit"
              disabled={isGenerating || !refineInput.trim()}
              className="bg-blue-600 hover:bg-blue-500 disabled:bg-slate-300 text-white px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer shrink-0 flex items-center gap-1"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Yêu cầu AI</span>
            </button>
          </form>
        )}

      </div>

    </div>
  );
}
