/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Sparkles, FileText, ClipboardList, Calendar, 
  Download, Copy, Save, Check, RefreshCw, Send, LayoutList, Upload,
  Link, Plus, Trash2, Eye, Edit3, X, Search
} from "lucide-react";
import { UserProfile, Document, DocType } from "../types";
import { generateMaterial, saveDocument } from "../lib/api";

interface ProfessionalWorkProps {
  profile: UserProfile;
  activeSubTab?: string;
  initialQuery?: string;
  openDocId?: string;
  documents: Document[];
  onDocumentCreated: () => void;
}

export default function ProfessionalWork({
  profile,
  activeSubTab = "plan",
  initialQuery = "",
  openDocId = "",
  documents,
  onDocumentCreated
}: ProfessionalWorkProps) {
  const [subTab, setSubTab] = useState<string>(activeSubTab);

  // States for Inputs
  // 1. Plan
  const [plType, setPlType] = useState("Kế hoạch giáo dục cá nhân năm học");
  const [customPlType, setCustomPlType] = useState("");
  const [plWeek, setPlWeek] = useState("Học kỳ I");
  const [customPlWeek, setCustomPlWeek] = useState("");
  const [plGoals, setPlGoals] = useState("Ứng dụng phương pháp dạy học tích cực, tổ chức 1 tiết chuyên đề");
  const [plDocInfo, setPlDocInfo] = useState("");
  const [plTemplate, setPlTemplate] = useState("");

  // Upload/Drag states
  const [uploadedDocName, setUploadedDocName] = useState("");
  const [uploadedTemplateName, setUploadedTemplateName] = useState("");
  const [isDragOverDoc, setIsDragOverDoc] = useState(false);
  const [isDragOverTemplate, setIsDragOverTemplate] = useState(false);

  // Upload/Drag states for meeting minutes
  const [uploadedMiTemplateName, setUploadedMiTemplateName] = useState("");
  const [uploadedMiDocName, setUploadedMiDocName] = useState("");
  const [isDragOverMiDoc, setIsDragOverMiDoc] = useState(false);
  const [isDragOverMiTemplate, setIsDragOverMiTemplate] = useState(false);

  // Upload/Drag states for progress reports
  const [uploadedReTemplateName, setUploadedReTemplateName] = useState("");
  const [uploadedReDocName, setUploadedReDocName] = useState("");
  const [isDragOverReDoc, setIsDragOverReDoc] = useState(false);
  const [isDragOverReTemplate, setIsDragOverReTemplate] = useState(false);

  // Upload/Drag states for lesson plans
  const [uploadedLessonWordName, setUploadedLessonWordName] = useState("");
  const [uploadedLessonPptName, setUploadedLessonPptName] = useState("");
  const [uploadedLessonIntegratedName, setUploadedLessonIntegratedName] = useState("");
  const [isDragOverLessonWord, setIsDragOverLessonWord] = useState(false);
  const [isDragOverLessonPpt, setIsDragOverLessonPpt] = useState(false);
  const [isDragOverLessonIntegrated, setIsDragOverLessonIntegrated] = useState(false);

  const isStandardPlan = plType === "Kế hoạch giáo dục cá nhân năm học" || 
                         plType === "Kế hoạch bồi dưỡng thường xuyên" || 
                         plType === "Kế hoạch dạy học chuyên đề tổ";

  const isStandardWeek = plWeek === "Học kỳ I" || 
                         plWeek === "Học kỳ II" || 
                         plWeek === "Tuần 1 - Tuần 9" || 
                         plWeek === "Cả năm học";

  // Actual File objects to enable full preview and downloading of original documents
  const [docInfoFile, setDocInfoFile] = useState<File | null>(null);
  const [templateFile, setTemplateFile] = useState<File | null>(null);
  const [miDocFile, setMiDocFile] = useState<File | null>(null);
  const [miTemplateFile, setMiTemplateFile] = useState<File | null>(null);
  const [reDocFile, setReDocFile] = useState<File | null>(null);
  const [reTemplateFile, setReTemplateFile] = useState<File | null>(null);
  const [lessonWordFile, setLessonWordFile] = useState<File | null>(null);
  const [lessonPptFile, setLessonPptFile] = useState<File | null>(null);
  const [lessonIntegratedFile, setLessonIntegratedFile] = useState<File | null>(null);

  // Download trigger helper for physical files
  const handleDownloadFile = (file: File) => {
    try {
      const url = URL.createObjectURL(file);
      const a = document.createElement("a");
      a.href = url;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Failed to download file:", err);
    }
  };

  // Redesigned high-fidelity dual-type file processing engine
  const processUploadedFile = (file: File, target: 'docInfo' | 'template' | 'miDocInfo' | 'miTemplate' | 'reDocInfo' | 'reTemplate' | 'lessonWord' | 'lessonPpt' | 'lessonIntegrated') => {
    if (target === 'docInfo') {
      setUploadedDocName(file.name);
      setDocInfoFile(file);
      setIsDragOverDoc(false);
    } else if (target === 'template') {
      setUploadedTemplateName(file.name);
      setTemplateFile(file);
      setIsDragOverTemplate(false);
    } else if (target === 'miDocInfo') {
      setUploadedMiDocName(file.name);
      setMiDocFile(file);
      setIsDragOverMiDoc(false);
    } else if (target === 'miTemplate') {
      setUploadedMiTemplateName(file.name);
      setMiTemplateFile(file);
      setIsDragOverMiTemplate(false);
    } else if (target === 'reDocInfo') {
      setUploadedReDocName(file.name);
      setReDocFile(file);
      setIsDragOverReDoc(false);
    } else if (target === 'reTemplate') {
      setUploadedReTemplateName(file.name);
      setReTemplateFile(file);
      setIsDragOverReTemplate(false);
    } else if (target === 'lessonWord') {
      setUploadedLessonWordName(file.name);
      setLessonWordFile(file);
      setIsDragOverLessonWord(false);
    } else if (target === 'lessonPpt') {
      setUploadedLessonPptName(file.name);
      setLessonPptFile(file);
      setIsDragOverLessonPpt(false);
    } else if (target === 'lessonIntegrated') {
      setUploadedLessonIntegratedName(file.name);
      setLessonIntegratedFile(file);
      setIsDragOverLessonIntegrated(false);
    }

    const isTextFile = (f: File) => {
      const textExtensions = ['.txt', '.md', '.json', '.csv', '.html', '.xml', '.css', '.js', '.ts', '.py'];
      const nameLower = f.name.toLowerCase();
      return f.type.startsWith('text/') || textExtensions.some(ext => nameLower.endsWith(ext));
    };

    if (isTextFile(file)) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        if (text) {
          if (target === 'docInfo') {
            setPlDocInfo(prev => prev ? `${prev}\n\n[Nội dung từ file: ${file.name}]\n${text}` : text);
          } else if (target === 'template') {
            setPlTemplate(prev => prev ? `${prev}\n\n[Mẫu từ file: ${file.name}]\n${text}` : text);
          } else if (target === 'miDocInfo') {
            setMiDocInfo(prev => prev ? `${prev}\n\n[Nội dung từ file: ${file.name}]\n${text}` : text);
          } else if (target === 'miTemplate') {
            setMiTemplate(prev => prev ? `${prev}\n\n[Mẫu từ file: ${file.name}]\n${text}` : text);
          } else if (target === 'reDocInfo') {
            setReDocInfo(prev => prev ? `${prev}\n\n[Nội dung từ file: ${file.name}]\n${text}` : text);
          } else if (target === 'reTemplate') {
            setReTemplate(prev => prev ? `${prev}\n\n[Mẫu từ file: ${file.name}]\n${text}` : text);
          } else if (target === 'lessonWord') {
            setLessonWord(prev => prev ? `${prev}\n\n[Nội dung từ file giáo án Word: ${file.name}]\n${text}` : text);
          } else if (target === 'lessonPpt') {
            setLessonPpt(prev => prev ? `${prev}\n\n[Nội dung từ file PowerPoint: ${file.name}]\n${text}` : text);
          } else if (target === 'lessonIntegrated') {
            setLessonIntegrated(prev => prev ? `${prev}\n\n[Nội dung lồng ghép: ${file.name}]\n${text}` : text);
          }
        }
      };
      reader.readAsText(file);
    } else {
      const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
      const format = file.name.split('.').pop()?.toUpperCase() || 'Không rõ';
      const descText = `[TÀI LIỆU ĐÍNH KÈM]
Tên tập tin: ${file.name}
Định dạng: ${format}
Dung lượng: ${sizeMB} MB

(Đây là tệp tin đã được tải lên hệ thống. Bạn có thể bấm nút "Xem & Sửa" hoặc "Mở xem" ở trên để xem trực tiếp, tải xuống tệp tin gốc hoặc chỉnh sửa phần ghi chú/tóm tắt nội dung này để cung cấp thêm ngữ cảnh cho AI thiết lập kế hoạch chuyên môn.)`;

      if (target === 'docInfo') {
        setPlDocInfo(prev => prev ? `${prev}\n\n${descText}` : descText);
      } else if (target === 'template') {
        setPlTemplate(prev => prev ? `${prev}\n\n${descText}` : descText);
      } else if (target === 'miDocInfo') {
        setMiDocInfo(prev => prev ? `${prev}\n\n${descText}` : descText);
      } else if (target === 'miTemplate') {
        setMiTemplate(prev => prev ? `${prev}\n\n${descText}` : descText);
      } else if (target === 'reDocInfo') {
        setReDocInfo(prev => prev ? `${prev}\n\n${descText}` : descText);
      } else if (target === 'reTemplate') {
        setReTemplate(prev => prev ? `${prev}\n\n${descText}` : descText);
      } else if (target === 'lessonWord') {
        setLessonWord(prev => prev ? `${prev}\n\n${descText}` : descText);
      } else if (target === 'lessonPpt') {
        setLessonPpt(prev => prev ? `${prev}\n\n${descText}` : descText);
      } else if (target === 'lessonIntegrated') {
        setLessonIntegrated(prev => prev ? `${prev}\n\n${descText}` : descText);
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, target: 'docInfo' | 'template' | 'miDocInfo' | 'miTemplate' | 'reDocInfo' | 'reTemplate' | 'lessonWord' | 'lessonPpt' | 'lessonIntegrated') => {
    const file = e.target.files?.[0];
    if (!file) return;
    processUploadedFile(file, target);
  };

  const handleFileDrop = (e: React.DragEvent<HTMLDivElement>, target: 'docInfo' | 'template' | 'miDocInfo' | 'miTemplate' | 'reDocInfo' | 'reTemplate' | 'lessonWord' | 'lessonPpt' | 'lessonIntegrated') => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    processUploadedFile(file, target);
  };

  // 2. Meeting Minutes
  const [miSubject, setMiSubject] = useState("Toán");
  const [customMiSubject, setCustomMiSubject] = useState("");
  const [miObjective, setMiObjective] = useState("Nghiên cứu bài dạy minh họa tiết sinh hoạt chuyên môn");
  const [customMiObjective, setCustomMiObjective] = useState("");
  const [miContent, setMiContent] = useState("Thống nhất phân phối chương trình, chuẩn bị thiết bị dạy học trực quan");
  const [miTemplate, setMiTemplate] = useState("");
  const [miDocInfo, setMiDocInfo] = useState("");

  const isStandardMiSubject = miSubject === "Toán" || 
                              miSubject === "Tiếng Việt" || 
                              miSubject === "Sinh hoạt tổng hợp";

  const isStandardMiObjective = miObjective === "Nghiên cứu bài dạy minh họa tiết sinh hoạt chuyên môn" || 
                                miObjective === "Họp tổ định kỳ đánh giá chất lượng dạy học" || 
                                miObjective === "Thống nhất ra đề kiểm tra định kỳ";

  // 3. Progress Reports
  const [reType, setReType] = useState("Báo cáo sơ kết giữa học kỳ I");
  const [customReType, setCustomReType] = useState("");
  const [reSubject, setReSubject] = useState("Toán");
  const [customReSubject, setCustomReSubject] = useState("");
  const [reStrengths, setReStrengths] = useState("Đa số học sinh hoàn thành tốt năng lực tính toán cơ bản");
  const [reTemplate, setReTemplate] = useState("");
  const [reDocInfo, setReDocInfo] = useState("");

  const isStandardReType = reType === "Báo cáo sơ kết giữa học kỳ I" || 
                           reType === "Báo cáo học kỳ I toàn khối" || 
                           reType === "Báo cáo tuần chuyên môn";

  const isStandardReSubject = reSubject === "Toán" || 
                              reSubject === "Tiếng Việt" || 
                              reSubject === "Tổng hợp tất cả các môn";

  // 4. Lesson Plans
  const [lessonSubject, setLessonSubject] = useState("Tổng hợp");
  const [customLessonSubject, setCustomLessonSubject] = useState("");
  const [lessonTitle, setLessonTitle] = useState("Giáo án năm học");
  const [lessonWord, setLessonWord] = useState("");
  const [lessonPpt, setLessonPpt] = useState("");
  const [lessonIntegrated, setLessonIntegrated] = useState("");

  const [lessonWordLinks, setLessonWordLinks] = useState<string[]>([]);
  const [newWordLink, setNewWordLink] = useState("");
  const [lessonPptLinks, setLessonPptLinks] = useState<string[]>([]);
  const [newPptLink, setNewPptLink] = useState("");
  const [lessonIntegratedLinks, setLessonIntegratedLinks] = useState<string[]>([]);
  const [newIntegratedLink, setNewIntegratedLink] = useState("");

  const isStandardLessonSubject = lessonSubject === "Toán" || 
                                  lessonSubject === "Tiếng Việt" || 
                                  lessonSubject === "Hoạt động trải nghiệm" || 
                                  lessonSubject === "Tổng hợp tất cả các môn";

  // State for interactive file opening, viewing and editing
  const [viewingFile, setViewingFile] = useState<{
    name: string;
    content: string;
    type: 'lessonWord' | 'lessonPpt' | 'lessonIntegrated' | 'docInfo' | 'template' | 'miDocInfo' | 'miTemplate' | 'reDocInfo' | 'reTemplate';
    label: string;
    fileObj?: File | null;
  } | null>(null);
  const [editedFileContent, setEditedFileContent] = useState("");
  const [findText, setFindText] = useState("");
  const [replaceText, setReplaceText] = useState("");
  const [modalTab, setModalTab] = useState<'preview' | 'editor'>('preview');

  // Interactive PDF/Image local Object URL states
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  useEffect(() => {
    if (viewingFile) {
      if (viewingFile.fileObj) {
        setModalTab('preview');
        const isPdf = viewingFile.fileObj.type === "application/pdf" || viewingFile.name.toLowerCase().endsWith(".pdf");
        const isImg = viewingFile.fileObj.type.startsWith("image/") || [".png", ".jpg", ".jpeg", ".gif", ".svg", ".webp"].some(ext => viewingFile.name.toLowerCase().endsWith(ext));
        
        if (isPdf) {
          const url = URL.createObjectURL(viewingFile.fileObj);
          setPdfUrl(url);
          setImageUrl(null);
        } else if (isImg) {
          const url = URL.createObjectURL(viewingFile.fileObj);
          setImageUrl(url);
          setPdfUrl(null);
        } else {
          setPdfUrl(null);
          setImageUrl(null);
        }
      } else {
        setModalTab('editor');
        setPdfUrl(null);
        setImageUrl(null);
      }
    } else {
      setPdfUrl(null);
      setImageUrl(null);
    }
  }, [viewingFile]);

  // Output/Loading states
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedText, setGeneratedText] = useState("");
  const [activeDocTitle, setActiveDocTitle] = useState("");
  const [refineInput, setRefineInput] = useState("");
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  // Fetch from initial doc if opened
  useEffect(() => {
    if (openDocId) {
      const doc = documents.find((d) => d.id === openDocId);
      if (doc) {
        setGeneratedText(doc.content);
        setActiveDocTitle(doc.title);
        if (["plan", "minutes", "report", "lesson-plan"].includes(doc.type)) {
          setSubTab(doc.type);
        }
      }
    }
  }, [openDocId, documents]);

  // Handle prop change
  useEffect(() => {
    if (activeSubTab) {
      setSubTab(activeSubTab);
    }
  }, [activeSubTab]);

  const handleGenerate = async () => {
    setIsGenerating(true);
    setGeneratedText("");

    let type: "professional" = "professional";
    let options = {};
    let title = "";

    if (subTab === "plan") {
      const finalPlType = plType === "Kế hoạch khác" ? (customPlType.trim() || "Kế hoạch khác") : plType;
      options = { subType: "plan", plType: finalPlType, plWeek, plGoals, plDocInfo, plTemplate };
      title = `${finalPlType} - Tuần ${plWeek} - Khối ${profile.grade.replace("Khối ", "")}`;
    } else if (subTab === "minutes") {
      const finalMiSubject = miSubject === "Khác" ? (customMiSubject.trim() || "Khác") : miSubject;
      const finalMiObjective = miObjective === "Khác" ? (customMiObjective.trim() || "Khác") : miObjective;
      options = { subType: "minutes", miSubject: finalMiSubject, miObjective: finalMiObjective, miContent, miTemplate, miDocInfo };
      title = `Biên bản họp tổ chuyên môn: ${finalMiObjective} - ${finalMiSubject}`;
    } else if (subTab === "report") {
      const finalReType = reType === "Khác" ? (customReType.trim() || "Khác") : reType;
      const finalReSubject = reSubject === "Khác" ? (customReSubject.trim() || "Khác") : reSubject;
      options = { subType: "report", reType: finalReType, reSubject: finalReSubject, reStrengths, reTemplate, reDocInfo };
      title = `${finalReType} - Môn ${finalReSubject} - Khối ${profile.grade.replace("Khối ", "")}`;
    } else if (subTab === "lesson-plan") {
      const finalLessonSubject = lessonSubject === "Khác" ? (customLessonSubject.trim() || "Khác") : lessonSubject;
      options = { 
        subType: "lesson-plan", 
        lessonSubject: finalLessonSubject, 
        lessonTitle, 
        lessonWord, 
        lessonPpt, 
        lessonIntegrated,
        lessonWordLinks,
        lessonPptLinks,
        lessonIntegratedLinks
      };
      title = `Giáo án: ${lessonTitle} - Môn ${finalLessonSubject}`;
    }

    setActiveDocTitle(title);

    try {
      const response = await generateMaterial("professional", options);
      setGeneratedText(response.content);
    } catch (err) {
      console.error(err);
      setGeneratedText("Lỗi máy chủ AI khi lập kế hoạch chuyên môn. Vui lòng bấm thử lại.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRefine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refineInput.trim() || !generatedText) return;

    setIsGenerating(true);
    try {
      const response = await generateMaterial("knowledge-chat", {
        docTitle: activeDocTitle,
        docContent: generatedText,
        query: refineInput + ". Hãy viết lại kế hoạch chuyên môn trên hoàn tất theo yêu cầu hiệu chỉnh, giữ định dạng Markdown chuẩn."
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

    let docType: DocType = "plan";
    if (subTab === "minutes") docType = "minutes";
    else if (subTab === "report") docType = "report";
    else if (subTab === "lesson-plan") docType = "lesson-plan";

    const newDoc: Document = {
      id: openDocId || "doc_" + Date.now(),
      title: activeDocTitle,
      type: docType,
      content: generatedText,
      grade: profile.grade,
      book: profile.books,
      subject: subTab === "minutes" ? miSubject : subTab === "report" ? reSubject : subTab === "lesson-plan" ? lessonSubject : "Tổng hợp",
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
    const title = activeDocTitle || "Ke_hoach_chuyen_mon";
    const header = `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><title>${title}</title><style>
      body { font-family: 'Times New Roman', serif; line-height: 1.6; padding: 20px; color: #000; }
      h1 { font-size: 16pt; text-align: center; font-weight: bold; margin-bottom: 20px; text-transform: uppercase; }
      h2 { font-size: 13pt; font-weight: bold; margin-top: 15px; margin-bottom: 5px; }
      h3 { font-size: 11pt; font-weight: bold; margin-top: 10px; margin-bottom: 5px; }
      p, li { font-size: 11pt; margin-bottom: 6px; }
      table { border-collapse: collapse; width: 100%; margin: 15px 0; }
      table, th, td { border: 1px solid black; padding: 6px; text-align: left; }
      th { background-color: #f2f2f2; font-weight: bold; }
    </style></head><body>`;
    const footer = "</body></html>";
    
    let htmlContent = generatedText
      .replace(/\r?\n/g, "<br>")
      .replace(/### (.*?)(?:<br>|$)/g, "<h3>$1</h3>")
      .replace(/## (.*?)(?:<br>|$)/g, "<h2>$1</h2>")
      .replace(/# (.*?)(?:<br>|$)/g, "<h1>$1</h1>")
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");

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
      if (line.startsWith("## ")) {
        return <h2 key={i} className="text-base font-bold text-slate-900 mt-5 mb-3 font-display border-b border-slate-100 pb-1">{line.replace("## ", "")}</h2>;
      }
      if (line.startsWith("# ")) {
        return <h1 key={i} className="text-lg font-black text-blue-800 mt-6 mb-4 font-display text-center uppercase">{line.replace("# ", "")}</h1>;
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
      
      {/* Left Input Configuration Panel */}
      <div className="w-full lg:w-[320px] bg-white border border-slate-200 rounded-2xl p-5 shadow-sm overflow-y-auto shrink-0 flex flex-col justify-between">
        <div className="space-y-5">
          
          {/* Subtab Navigation */}
          <div className="bg-slate-100 p-1 rounded-xl grid grid-cols-4 gap-1 text-[9px] font-bold">
            <button
              onClick={() => { setSubTab("plan"); setGeneratedText(""); }}
              className={`py-2 px-0.5 rounded-lg text-center cursor-pointer transition ${subTab === "plan" ? "bg-white text-blue-700 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
            >
              📅 Kế hoạch
            </button>
            <button
              onClick={() => { setSubTab("minutes"); setGeneratedText(""); }}
              className={`py-2 px-0.5 rounded-lg text-center cursor-pointer transition ${subTab === "minutes" ? "bg-white text-blue-700 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
            >
              📝 Biên bản
            </button>
            <button
              onClick={() => { setSubTab("report"); setGeneratedText(""); }}
              className={`py-2 px-0.5 rounded-lg text-center cursor-pointer transition ${subTab === "report" ? "bg-white text-blue-700 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
            >
              📊 Báo cáo
            </button>
            <button
              onClick={() => { setSubTab("lesson-plan"); setGeneratedText(""); }}
              className={`py-2 px-0.5 rounded-lg text-center cursor-pointer transition ${subTab === "lesson-plan" ? "bg-white text-blue-700 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
            >
              📚 Giáo án
            </button>
          </div>

          <div className="border-t border-slate-100 pt-3 space-y-4">
            {/* Input Forms */}
            {subTab === "plan" && (
              <>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Loại kế hoạch chuyên môn</label>
                  <select
                    value={plType}
                    onChange={(e) => {
                      const val = e.target.value;
                      setPlType(val);
                      if (val !== "Kế hoạch khác" && val !== "Kế hoạch giáo dục cá nhân năm học" && val !== "Kế hoạch bồi dưỡng thường xuyên" && val !== "Kế hoạch dạy học chuyên đề tổ") {
                        setCustomPlType(val);
                      }
                    }}
                    className="w-full text-xs bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-lg p-2.5 outline-none font-semibold text-slate-700"
                  >
                    <option value="Kế hoạch giáo dục cá nhân năm học">Kế hoạch giáo dục cá nhân năm học</option>
                    <option value="Kế hoạch bồi dưỡng thường xuyên">Kế hoạch bồi dưỡng thường xuyên cá nhân</option>
                    <option value="Kế hoạch dạy học chuyên đề tổ">Kế hoạch dạy học chuyên đề cấp Tổ</option>
                    {!isStandardPlan && plType !== "Kế hoạch khác" && plType.trim() !== "" && (
                      <option value={plType}>{plType}</option>
                    )}
                    <option value="Kế hoạch khác">Kế hoạch khác...</option>
                  </select>
                </div>
                {plType === "Kế hoạch khác" && (
                  <div className="space-y-1 bg-pink-50/50 dark:bg-pink-950/10 p-3 rounded-xl border border-pink-200/55 dark:border-pink-900/30">
                    <label className="block text-[10px] font-bold text-pink-600 block mb-1">Nhập tên kế hoạch khác</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        required
                        placeholder="Ví dụ: Kế hoạch ngoại khóa, Kế hoạch phụ đạo..."
                        value={customPlType}
                        onChange={(e) => setCustomPlType(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            if (customPlType.trim()) {
                              setPlType(customPlType.trim());
                            }
                          }
                        }}
                        className="flex-1 text-xs bg-white border border-pink-300 focus:border-pink-500 rounded-lg p-2.5 outline-none font-semibold text-slate-700"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (customPlType.trim()) {
                            setPlType(customPlType.trim());
                          }
                        }}
                        disabled={!customPlType.trim()}
                        className="px-3 bg-pink-600 hover:bg-pink-500 disabled:bg-slate-300 disabled:cursor-not-allowed text-white rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Xác nhận
                      </button>
                    </div>
                  </div>
                )}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Tuần / Giai đoạn</label>
                  <select
                    value={plWeek}
                    onChange={(e) => {
                      const val = e.target.value;
                      setPlWeek(val);
                      if (val !== "Khác" && val !== "Học kỳ I" && val !== "Học kỳ II" && val !== "Tuần 1 - Tuần 9" && val !== "Cả năm học") {
                        setCustomPlWeek(val);
                      }
                    }}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none font-semibold text-slate-700"
                  >
                    <option value="Học kỳ I">Cả học kỳ I</option>
                    <option value="Học kỳ II">Cả học kỳ II</option>
                    <option value="Tuần 1 - Tuần 9">Giai đoạn Giữa HK1</option>
                    <option value="Cả năm học">Toàn bộ năm học hành chính</option>
                    {!isStandardWeek && plWeek !== "Khác" && plWeek.trim() !== "" && (
                      <option value={plWeek}>{plWeek}</option>
                    )}
                    <option value="Khác">Khác...</option>
                  </select>
                </div>
                {plWeek === "Khác" && (
                  <div className="space-y-1 bg-pink-50/50 dark:bg-pink-950/10 p-3 rounded-xl border border-pink-200/55 dark:border-pink-900/30">
                    <label className="block text-[10px] font-bold text-pink-600 block mb-1">Nhập tuần / giai đoạn khác</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        required
                        placeholder="Ví dụ: Tuần 10 - Tuần 15, Học kỳ phụ..."
                        value={customPlWeek}
                        onChange={(e) => setCustomPlWeek(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            if (customPlWeek.trim()) {
                              setPlWeek(customPlWeek.trim());
                            }
                          }
                        }}
                        className="flex-1 text-xs bg-white border border-pink-300 focus:border-pink-500 rounded-lg p-2.5 outline-none font-semibold text-slate-700"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (customPlWeek.trim()) {
                            setPlWeek(customPlWeek.trim());
                          }
                        }}
                        disabled={!customPlWeek.trim()}
                        className="px-3 bg-pink-600 hover:bg-pink-500 disabled:bg-slate-300 disabled:cursor-not-allowed text-white rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Xác nhận
                      </button>
                    </div>
                  </div>
                )}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Nhiệm vụ trọng tâm giáo viên</label>
                  <textarea
                    value={plGoals}
                    onChange={(e) => setPlGoals(e.target.value)}
                    rows={4}
                    className="w-full text-xs bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-lg p-2.5 outline-none font-semibold text-slate-700 resize-none"
                  />
                </div>
                <div 
                  onDragOver={(e) => { e.preventDefault(); setIsDragOverDoc(true); }}
                  onDragLeave={() => setIsDragOverDoc(false)}
                  onDrop={(e) => handleFileDrop(e, 'docInfo')}
                  className={`space-y-1 p-1 rounded-xl transition-all duration-200 ${isDragOverDoc ? 'bg-blue-50/80 dark:bg-blue-950/20 border-2 border-dashed border-blue-400 p-2' : ''}`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Thông tin tài liệu</label>
                    <label className="flex items-center gap-1.5 text-[10px] font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer transition-colors">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Tải tài liệu lên</span>
                      <input 
                        type="file" 
                        className="hidden" 
                        accept=".txt,.doc,.docx,.pdf,.csv,.json,.md,.html,.ppt,.pptx,.xls,.xlsx,.png,.jpg,.jpeg,.gif,.svg" 
                        onChange={(e) => handleFileUpload(e, 'docInfo')} 
                      />
                    </label>
                  </div>
                  {uploadedDocName && (
                    <div className="flex items-center justify-between bg-emerald-50/50 dark:bg-emerald-950/10 border border-emerald-200/60 rounded-xl p-2.5 shadow-sm mb-2.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <FileText className="w-4 h-4 text-emerald-600 shrink-0" />
                        <p className="text-[11px] font-bold text-slate-800 truncate">{uploadedDocName}</p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setViewingFile({
                              name: uploadedDocName,
                              content: plDocInfo,
                              type: 'docInfo',
                              label: 'Thông tin tài liệu kế hoạch',
                              fileObj: docInfoFile
                            });
                            setEditedFileContent(plDocInfo);
                          }}
                          className="px-2 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[10px] font-bold transition flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Mở xem</span>
                        </button>
                        {docInfoFile && (
                          <button
                            type="button"
                            onClick={() => handleDownloadFile(docInfoFile)}
                            className="p-1 text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition cursor-pointer"
                            title="Tải tệp tin gốc"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setUploadedDocName("");
                            setPlDocInfo("");
                            setDocInfoFile(null);
                          }}
                          className="p-1 text-slate-400 hover:text-rose-500 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                          title="Xóa tập tin"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                  <textarea
                    value={plDocInfo}
                    onChange={(e) => setPlDocInfo(e.target.value)}
                    placeholder="Nhập thông tin tài liệu liên quan, yêu cầu đặc thù, văn bản hướng dẫn... Hoặc kéo thả file tài liệu vào đây."
                    rows={4}
                    className="w-full text-xs bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-lg p-2.5 outline-none font-semibold text-slate-700 resize-none"
                  />
                </div>
                <div 
                  onDragOver={(e) => { e.preventDefault(); setIsDragOverTemplate(true); }}
                  onDragLeave={() => setIsDragOverTemplate(false)}
                  onDrop={(e) => handleFileDrop(e, 'template')}
                  className={`space-y-1 p-1 rounded-xl transition-all duration-200 ${isDragOverTemplate ? 'bg-blue-50/80 dark:bg-blue-950/20 border-2 border-dashed border-blue-400 p-2' : ''}`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">File mẫu (Khung / Đề mục quy định)</label>
                    <label className="flex items-center gap-1.5 text-[10px] font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer transition-colors">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Tải file mẫu lên</span>
                      <input 
                        type="file" 
                        className="hidden" 
                        accept=".txt,.doc,.docx,.pdf,.csv,.json,.md,.html,.ppt,.pptx,.xls,.xlsx,.png,.jpg,.jpeg,.gif,.svg" 
                        onChange={(e) => handleFileUpload(e, 'template')} 
                      />
                    </label>
                  </div>
                  {uploadedTemplateName && (
                    <div className="flex items-center justify-between bg-blue-50/50 dark:bg-blue-950/10 border border-blue-200/60 rounded-xl p-2.5 shadow-sm mb-2.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <FileText className="w-4 h-4 text-blue-600 shrink-0" />
                        <p className="text-[11px] font-bold text-slate-800 truncate">{uploadedTemplateName}</p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setViewingFile({
                              name: uploadedTemplateName,
                              content: plTemplate,
                              type: 'template',
                              label: 'File mẫu kế hoạch',
                              fileObj: templateFile
                            });
                            setEditedFileContent(plTemplate);
                          }}
                          className="px-2 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-[10px] font-bold transition flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Mở xem</span>
                        </button>
                        {templateFile && (
                          <button
                            type="button"
                            onClick={() => handleDownloadFile(templateFile)}
                            className="p-1 text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition cursor-pointer"
                            title="Tải tệp tin gốc"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setUploadedTemplateName("");
                            setPlTemplate("");
                            setTemplateFile(null);
                          }}
                          className="p-1 text-slate-400 hover:text-rose-500 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                          title="Xóa tập tin"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                  <textarea
                    value={plTemplate}
                    onChange={(e) => setPlTemplate(e.target.value)}
                    placeholder="Dán cấu trúc dàn ý, các mục bắt buộc từ File mẫu... Hoặc kéo thả file mẫu vào đây."
                    rows={4}
                    className="w-full text-xs bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-lg p-2.5 outline-none font-semibold text-slate-700 resize-none"
                  />
                </div>
              </>
            )}

            {subTab === "minutes" && (
              <>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Môn sinh hoạt chuyên đề</label>
                  <select
                    value={miSubject}
                    onChange={(e) => {
                      const val = e.target.value;
                      setMiSubject(val);
                      if (val !== "Khác" && val !== "Toán" && val !== "Tiếng Việt" && val !== "Sinh hoạt tổng hợp") {
                        setCustomMiSubject(val);
                      }
                    }}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none font-semibold text-slate-700"
                  >
                    <option value="Toán">Toán học</option>
                    <option value="Tiếng Việt">Tiếng Việt</option>
                    <option value="Sinh hoạt tổng hợp">Tổ chuyên môn tổng hợp</option>
                    {!isStandardMiSubject && miSubject !== "Khác" && miSubject.trim() !== "" && (
                      <option value={miSubject}>{miSubject}</option>
                    )}
                    <option value="Khác">Khác...</option>
                  </select>
                </div>
                {miSubject === "Khác" && (
                  <div className="space-y-1 bg-pink-50/50 dark:bg-pink-950/10 p-3 rounded-xl border border-pink-200/55 dark:border-pink-900/30">
                    <label className="block text-[10px] font-bold text-pink-600 block mb-1">Nhập môn sinh hoạt chuyên đề khác</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        required
                        placeholder="Ví dụ: Khoa học, Lịch sử & Địa lí, Tiếng Anh..."
                        value={customMiSubject}
                        onChange={(e) => setCustomMiSubject(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            if (customMiSubject.trim()) {
                              setMiSubject(customMiSubject.trim());
                            }
                          }
                        }}
                        className="flex-1 text-xs bg-white border border-pink-300 focus:border-pink-500 rounded-lg p-2.5 outline-none font-semibold text-slate-700"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (customMiSubject.trim()) {
                            setMiSubject(customMiSubject.trim());
                          }
                        }}
                        disabled={!customMiSubject.trim()}
                        className="px-3 bg-pink-600 hover:bg-pink-500 disabled:bg-slate-300 disabled:cursor-not-allowed text-white rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Xác nhận
                      </button>
                    </div>
                  </div>
                )}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Nội dung / Chuyên đề sinh hoạt</label>
                  <select
                    value={miObjective}
                    onChange={(e) => {
                      const val = e.target.value;
                      setMiObjective(val);
                      if (val !== "Khác" && val !== "Nghiên cứu bài dạy minh họa tiết sinh hoạt chuyên môn" && val !== "Họp tổ định kỳ đánh giá chất lượng dạy học" && val !== "Thống nhất ra đề kiểm tra định kỳ") {
                        setCustomMiObjective(val);
                      }
                    }}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none font-semibold text-slate-700"
                  >
                    <option value="Nghiên cứu bài dạy minh họa tiết sinh hoạt chuyên môn">Nghiên cứu bài dạy minh họa (SHCM 2345)</option>
                    <option value="Họp tổ định kỳ đánh giá chất lượng dạy học">Đánh giá sinh hoạt tổ định kỳ tháng</option>
                    <option value="Thống nhất ra đề kiểm tra định kỳ">Thống nhất biên soạn đề kiểm tra định kỳ</option>
                    {!isStandardMiObjective && miObjective !== "Khác" && miObjective.trim() !== "" && (
                      <option value={miObjective}>{miObjective}</option>
                    )}
                    <option value="Khác">Khác...</option>
                  </select>
                </div>
                {miObjective === "Khác" && (
                  <div className="space-y-1 bg-pink-50/50 dark:bg-pink-950/10 p-3 rounded-xl border border-pink-200/55 dark:border-pink-900/30">
                    <label className="block text-[10px] font-bold text-pink-600 block mb-1">Nhập nội dung / chuyên đề sinh hoạt khác</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        required
                        placeholder="Ví dụ: Triển khai hoạt động trải nghiệm, Chuyên đề STEM..."
                        value={customMiObjective}
                        onChange={(e) => setCustomMiObjective(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            if (customMiObjective.trim()) {
                              setMiObjective(customMiObjective.trim());
                            }
                          }
                        }}
                        className="flex-1 text-xs bg-white border border-pink-300 focus:border-pink-500 rounded-lg p-2.5 outline-none font-semibold text-slate-700"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (customMiObjective.trim()) {
                            setMiObjective(customMiObjective.trim());
                          }
                        }}
                        disabled={!customMiObjective.trim()}
                        className="px-3 bg-pink-600 hover:bg-pink-500 disabled:bg-slate-300 disabled:cursor-not-allowed text-white rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Xác nhận
                      </button>
                    </div>
                  </div>
                )}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Diễn biến / Quyết nghị chính</label>
                  <textarea
                    value={miContent}
                    onChange={(e) => setMiContent(e.target.value)}
                    rows={4}
                    className="w-full text-xs bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-lg p-2.5 outline-none font-semibold text-slate-700 resize-none"
                  />
                </div>

                <div 
                  onDragOver={(e) => { e.preventDefault(); setIsDragOverMiDoc(true); }}
                  onDragLeave={() => setIsDragOverMiDoc(false)}
                  onDrop={(e) => handleFileDrop(e, 'miDocInfo')}
                  className={`space-y-1 p-1 rounded-xl transition-all duration-200 ${isDragOverMiDoc ? 'bg-blue-50/80 dark:bg-blue-950/20 border-2 border-dashed border-blue-400 p-2' : ''}`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Thông tin tài liệu</label>
                    <label className="flex items-center gap-1.5 text-[10px] font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer transition-colors">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Tải tài liệu lên</span>
                      <input 
                        type="file" 
                        className="hidden" 
                        accept=".txt,.doc,.docx,.pdf,.csv,.json,.md,.html,.ppt,.pptx,.xls,.xlsx,.png,.jpg,.jpeg,.gif,.svg" 
                        onChange={(e) => handleFileUpload(e, 'miDocInfo')} 
                      />
                    </label>
                  </div>
                  {uploadedMiDocName && (
                    <div className="flex items-center justify-between bg-emerald-50/50 dark:bg-emerald-950/10 border border-emerald-200/60 rounded-xl p-2.5 shadow-sm mb-2.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <FileText className="w-4 h-4 text-emerald-600 shrink-0" />
                        <p className="text-[11px] font-bold text-slate-800 truncate">{uploadedMiDocName}</p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setViewingFile({
                              name: uploadedMiDocName,
                              content: miDocInfo,
                              type: 'miDocInfo',
                              label: 'Thông tin tài liệu biên bản',
                              fileObj: miDocFile
                            });
                            setEditedFileContent(miDocInfo);
                          }}
                          className="px-2 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[10px] font-bold transition flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Mở xem</span>
                        </button>
                        {miDocFile && (
                          <button
                            type="button"
                            onClick={() => handleDownloadFile(miDocFile)}
                            className="p-1 text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition cursor-pointer"
                            title="Tải tệp tin gốc"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setUploadedMiDocName("");
                            setMiDocInfo("");
                            setMiDocFile(null);
                          }}
                          className="p-1 text-slate-400 hover:text-rose-500 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                          title="Xóa tập tin"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                  <textarea
                    value={miDocInfo}
                    onChange={(e) => setMiDocInfo(e.target.value)}
                    placeholder="Nhập thông tin tài liệu liên quan, nghị quyết, văn bản hướng dẫn... Hoặc kéo thả file tài liệu vào đây."
                    rows={4}
                    className="w-full text-xs bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-lg p-2.5 outline-none font-semibold text-slate-700 resize-none"
                  />
                </div>

                <div 
                  onDragOver={(e) => { e.preventDefault(); setIsDragOverMiTemplate(true); }}
                  onDragLeave={() => setIsDragOverMiTemplate(false)}
                  onDrop={(e) => handleFileDrop(e, 'miTemplate')}
                  className={`space-y-1 p-1 rounded-xl transition-all duration-200 ${isDragOverMiTemplate ? 'bg-blue-50/80 dark:bg-blue-950/20 border-2 border-dashed border-blue-400 p-2' : ''}`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Mẫu biên bản (Cấu trúc quy định)</label>
                    <label className="flex items-center gap-1.5 text-[10px] font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer transition-colors">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Tải mẫu biên bản lên</span>
                      <input 
                        type="file" 
                        className="hidden" 
                        accept=".txt,.doc,.docx,.pdf,.csv,.json,.md,.html,.ppt,.pptx,.xls,.xlsx,.png,.jpg,.jpeg,.gif,.svg" 
                        onChange={(e) => handleFileUpload(e, 'miTemplate')} 
                      />
                    </label>
                  </div>
                  {uploadedMiTemplateName && (
                    <div className="flex items-center justify-between bg-blue-50/50 dark:bg-blue-950/10 border border-blue-200/60 rounded-xl p-2.5 shadow-sm mb-2.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <FileText className="w-4 h-4 text-blue-600 shrink-0" />
                        <p className="text-[11px] font-bold text-slate-800 truncate">{uploadedMiTemplateName}</p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setViewingFile({
                              name: uploadedMiTemplateName,
                              content: miTemplate,
                              type: 'miTemplate',
                              label: 'Mẫu biên bản',
                              fileObj: miTemplateFile
                            });
                            setEditedFileContent(miTemplate);
                          }}
                          className="px-2 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-[10px] font-bold transition flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Mở xem</span>
                        </button>
                        {miTemplateFile && (
                          <button
                            type="button"
                            onClick={() => handleDownloadFile(miTemplateFile)}
                            className="p-1 text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition cursor-pointer"
                            title="Tải tệp tin gốc"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setUploadedMiTemplateName("");
                            setMiTemplate("");
                            setMiTemplateFile(null);
                          }}
                          className="p-1 text-slate-400 hover:text-rose-500 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                          title="Xóa tập tin"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                  <textarea
                    value={miTemplate}
                    onChange={(e) => setMiTemplate(e.target.value)}
                    placeholder="Dán cấu trúc biên bản họp tổ, các mục chính quy định... Hoặc kéo thả file mẫu vào đây."
                    rows={4}
                    className="w-full text-xs bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-lg p-2.5 outline-none font-semibold text-slate-700 resize-none"
                  />
                </div>
              </>
            )}

            {subTab === "report" && (
              <>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Mẫu báo cáo tiến độ</label>
                  <select
                    value={reType}
                    onChange={(e) => {
                      const val = e.target.value;
                      setReType(val);
                      if (val !== "Khác" && val !== "Báo cáo sơ kết giữa học kỳ I" && val !== "Báo cáo học kỳ I toàn khối" && val !== "Báo cáo tuần chuyên môn") {
                        setCustomReType(val);
                      }
                    }}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none font-semibold text-slate-700"
                  >
                    <option value="Báo cáo sơ kết giữa học kỳ I">Báo cáo giữa học kỳ I</option>
                    <option value="Báo cáo học kỳ I toàn khối">Báo cáo tổng kết học kỳ I</option>
                    <option value="Báo cáo tuần chuyên môn">Báo cáo tuần/tháng chuyên môn</option>
                    {!isStandardReType && reType !== "Khác" && reType.trim() !== "" && (
                      <option value={reType}>{reType}</option>
                    )}
                    <option value="Khác">Khác...</option>
                  </select>
                </div>
                {reType === "Khác" && (
                  <div className="space-y-1 bg-pink-50/50 dark:bg-pink-950/10 p-3 rounded-xl border border-pink-200/55 dark:border-pink-900/30">
                    <label className="block text-[10px] font-bold text-pink-600 block mb-1">Nhập mẫu báo cáo khác</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        required
                        placeholder="Ví dụ: Báo cáo đột xuất, Báo cáo chuyên đề..."
                        value={customReType}
                        onChange={(e) => setCustomReType(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            if (customReType.trim()) {
                              setReType(customReType.trim());
                            }
                          }
                        }}
                        className="flex-1 text-xs bg-white border border-pink-300 focus:border-pink-500 rounded-lg p-2.5 outline-none font-semibold text-slate-700"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (customReType.trim()) {
                            setReType(customReType.trim());
                          }
                        }}
                        disabled={!customReType.trim()}
                        className="px-3 bg-pink-600 hover:bg-pink-500 disabled:bg-slate-300 disabled:cursor-not-allowed text-white rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Xác nhận
                      </button>
                    </div>
                  </div>
                )}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Môn học tổng hợp</label>
                  <select
                    value={reSubject}
                    onChange={(e) => {
                      const val = e.target.value;
                      setReSubject(val);
                      if (val !== "Khác" && val !== "Toán" && val !== "Tiếng Việt" && val !== "Tổng hợp tất cả các môn") {
                        setCustomReSubject(val);
                      }
                    }}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none font-semibold text-slate-700"
                  >
                    <option value="Toán">Toán học</option>
                    <option value="Tiếng Việt">Tiếng Việt</option>
                    <option value="Tổng hợp tất cả các môn">Tổng hợp tất cả các môn</option>
                    {!isStandardReSubject && reSubject !== "Khác" && reSubject.trim() !== "" && (
                      <option value={reSubject}>{reSubject}</option>
                    )}
                    <option value="Khác">Khác...</option>
                  </select>
                </div>
                {reSubject === "Khác" && (
                  <div className="space-y-1 bg-pink-50/50 dark:bg-pink-950/10 p-3 rounded-xl border border-pink-200/55 dark:border-pink-900/30">
                    <label className="block text-[10px] font-bold text-pink-600 block mb-1">Nhập môn học khác</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        required
                        placeholder="Ví dụ: Khoa học, Lịch sử & Địa lí..."
                        value={customReSubject}
                        onChange={(e) => setCustomReSubject(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            if (customReSubject.trim()) {
                              setReSubject(customReSubject.trim());
                            }
                          }
                        }}
                        className="flex-1 text-xs bg-white border border-pink-300 focus:border-pink-500 rounded-lg p-2.5 outline-none font-semibold text-slate-700"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (customReSubject.trim()) {
                            setReSubject(customReSubject.trim());
                          }
                        }}
                        disabled={!customReSubject.trim()}
                        className="px-3 bg-pink-600 hover:bg-pink-500 disabled:bg-slate-300 disabled:cursor-not-allowed text-white rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Xác nhận
                      </button>
                    </div>
                  </div>
                )}
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Đánh giá ưu điểm học sinh</label>
                  <textarea
                    value={reStrengths}
                    onChange={(e) => setReStrengths(e.target.value)}
                    rows={4}
                    className="w-full text-xs bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-lg p-2.5 outline-none font-semibold text-slate-700 resize-none"
                  />
                </div>

                <div 
                  onDragOver={(e) => { e.preventDefault(); setIsDragOverReDoc(true); }}
                  onDragLeave={() => setIsDragOverReDoc(false)}
                  onDrop={(e) => handleFileDrop(e, 'reDocInfo')}
                  className={`space-y-1 p-1 rounded-xl transition-all duration-200 ${isDragOverReDoc ? 'bg-blue-50/80 dark:bg-blue-950/20 border-2 border-dashed border-blue-400 p-2' : ''}`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Thông tin tài liệu</label>
                    <label className="flex items-center gap-1.5 text-[10px] font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer transition-colors">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Tải tài liệu lên</span>
                      <input 
                        type="file" 
                        className="hidden" 
                        accept=".txt,.doc,.docx,.pdf,.csv,.json,.md,.html,.ppt,.pptx,.xls,.xlsx,.png,.jpg,.jpeg,.gif,.svg" 
                        onChange={(e) => handleFileUpload(e, 'reDocInfo')} 
                      />
                    </label>
                  </div>
                  {uploadedReDocName && (
                    <div className="flex items-center justify-between bg-emerald-50/50 dark:bg-emerald-950/10 border border-emerald-200/60 rounded-xl p-2.5 shadow-sm mb-2.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <FileText className="w-4 h-4 text-emerald-600 shrink-0" />
                        <p className="text-[11px] font-bold text-slate-800 truncate">{uploadedReDocName}</p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setViewingFile({
                              name: uploadedReDocName,
                              content: reDocInfo,
                              type: 'reDocInfo',
                              label: 'Thông tin tài liệu báo cáo',
                              fileObj: reDocFile
                            });
                            setEditedFileContent(reDocInfo);
                          }}
                          className="px-2 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[10px] font-bold transition flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Mở xem</span>
                        </button>
                        {reDocFile && (
                          <button
                            type="button"
                            onClick={() => handleDownloadFile(reDocFile)}
                            className="p-1 text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition cursor-pointer"
                            title="Tải tệp tin gốc"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setUploadedReDocName("");
                            setReDocInfo("");
                            setReDocFile(null);
                          }}
                          className="p-1 text-slate-400 hover:text-rose-500 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                          title="Xóa tập tin"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                  <textarea
                    value={reDocInfo}
                    onChange={(e) => setReDocInfo(e.target.value)}
                    placeholder="Nhập thông tin tài liệu liên quan, số liệu, báo cáo chi tiết phụ... Hoặc kéo thả file tài liệu vào đây."
                    rows={4}
                    className="w-full text-xs bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-lg p-2.5 outline-none font-semibold text-slate-700 resize-none"
                  />
                </div>

                <div 
                  onDragOver={(e) => { e.preventDefault(); setIsDragOverReTemplate(true); }}
                  onDragLeave={() => setIsDragOverReTemplate(false)}
                  onDrop={(e) => handleFileDrop(e, 'reTemplate')}
                  className={`space-y-1 p-1 rounded-xl transition-all duration-200 ${isDragOverReTemplate ? 'bg-blue-50/80 dark:bg-blue-950/20 border-2 border-dashed border-blue-400 p-2' : ''}`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Mẫu báo cáo (Cấu trúc quy định)</label>
                    <label className="flex items-center gap-1.5 text-[10px] font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer transition-colors">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Tải mẫu báo cáo lên</span>
                      <input 
                        type="file" 
                        className="hidden" 
                        accept=".txt,.doc,.docx,.pdf,.csv,.json,.md,.html,.ppt,.pptx,.xls,.xlsx,.png,.jpg,.jpeg,.gif,.svg" 
                        onChange={(e) => handleFileUpload(e, 'reTemplate')} 
                      />
                    </label>
                  </div>
                  {uploadedReTemplateName && (
                    <div className="flex items-center justify-between bg-blue-50/50 dark:bg-blue-950/10 border border-blue-200/60 rounded-xl p-2.5 shadow-sm mb-2.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <FileText className="w-4 h-4 text-blue-600 shrink-0" />
                        <p className="text-[11px] font-bold text-slate-800 truncate">{uploadedReTemplateName}</p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setViewingFile({
                              name: uploadedReTemplateName,
                              content: reTemplate,
                              type: 'reTemplate',
                              label: 'Mẫu báo cáo',
                              fileObj: reTemplateFile
                            });
                            setEditedFileContent(reTemplate);
                          }}
                          className="px-2 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-[10px] font-bold transition flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Mở xem</span>
                        </button>
                        {reTemplateFile && (
                          <button
                            type="button"
                            onClick={() => handleDownloadFile(reTemplateFile)}
                            className="p-1 text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition cursor-pointer"
                            title="Tải tệp tin gốc"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setUploadedReTemplateName("");
                            setReTemplate("");
                            setReTemplateFile(null);
                          }}
                          className="p-1 text-slate-400 hover:text-rose-500 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                          title="Xóa tập tin"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                  <textarea
                    value={reTemplate}
                    onChange={(e) => setReTemplate(e.target.value)}
                    placeholder="Dán mẫu báo cáo quy chuẩn của sở/phòng, cấu trúc các mục chính... Hoặc kéo thả file mẫu vào đây."
                    rows={4}
                    className="w-full text-xs bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-lg p-2.5 outline-none font-semibold text-slate-700 resize-none"
                  />
                </div>
              </>
            )}

            {subTab === "lesson-plan" && (
              <>
                {/* --- MỤC I: GIÁO ÁN WORD --- */}
                <div className="border border-slate-200 rounded-xl p-4 bg-white shadow-sm space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <h3 className="text-xs font-extrabold text-slate-800 flex items-center gap-2 tracking-wide">
                      <span className="text-blue-600 text-sm">Ⅰ.</span> GIÁO ÁN WORD (NĂM HỌC)
                    </h3>
                    <label className="flex items-center gap-1 px-2.5 py-1 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg text-[10px] font-bold cursor-pointer transition">
                      <Upload className="w-3 h-3" />
                      <span>Tải giáo án lên</span>
                      <input 
                        type="file" 
                        className="hidden" 
                        accept=".txt,.doc,.docx,.pdf,.csv,.json,.md,.html,.ppt,.pptx,.xls,.xlsx,.png,.jpg,.jpeg,.gif,.svg" 
                        onChange={(e) => handleFileUpload(e, 'lessonWord')} 
                      />
                    </label>
                  </div>

                  {uploadedLessonWordName && (
                    <div className="flex items-center justify-between bg-blue-50/50 border border-blue-150 rounded-xl p-3 shadow-sm">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 font-bold text-xs">
                          W
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-800 truncate">{uploadedLessonWordName}</p>
                          <p className="text-[10px] text-blue-600 font-semibold">Tập tin Giáo án Word</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setViewingFile({
                              name: uploadedLessonWordName,
                              content: lessonWord,
                              type: 'lessonWord',
                              label: 'Giáo án Word (Năm học)',
                              fileObj: lessonWordFile
                            });
                            setEditedFileContent(lessonWord);
                          }}
                          className="px-2.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-[10px] font-bold transition flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Mở xem</span>
                        </button>
                        {lessonWordFile && (
                          <button
                            type="button; cursor-pointer"
                            onClick={() => handleDownloadFile(lessonWordFile)}
                            className="p-1.5 text-slate-500 hover:text-blue-600 dark:text-slate-400 hover:bg-slate-100 rounded-lg transition cursor-pointer"
                            title="Tải tệp tin gốc"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setUploadedLessonWordName("");
                            setLessonWord("");
                            setLessonWordFile(null);
                          }}
                          className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-slate-100 transition"
                          title="Xóa tập tin"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}

                  <div 
                    onDragOver={(e) => { e.preventDefault(); setIsDragOverLessonWord(true); }}
                    onDragLeave={() => setIsDragOverLessonWord(false)}
                    onDrop={(e) => handleFileDrop(e, 'lessonWord')}
                    className={`space-y-1 rounded-lg transition-all duration-200 ${isDragOverLessonWord ? 'bg-blue-50/50 border-2 border-dashed border-blue-400 p-2' : ''}`}
                  >
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Nội dung giáo án năm học</label>
                    <textarea
                      value={lessonWord}
                      onChange={(e) => setLessonWord(e.target.value)}
                      placeholder="Nhập phác thảo giáo án Word hoặc nội dung giáo án năm học chi tiết... Hoặc kéo thả file giáo án vào đây."
                      rows={4}
                      className="w-full text-xs bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-lg p-2.5 outline-none font-semibold text-slate-700 resize-none"
                    />
                  </div>

                  {/* Links for Word */}
                  <div className="space-y-2 bg-slate-50 p-3 rounded-lg border border-slate-100">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                      <Link className="w-3 h-3 text-blue-600" />
                      <span>Chứa các đường liên kết tài liệu lưu trữ (Google Drive, OneDrive...)</span>
                    </label>
                    
                    <div className="flex gap-2">
                      <input
                        type="url"
                        placeholder="Dán đường dẫn (URL) lưu giáo án tại đây..."
                        value={newWordLink}
                        onChange={(e) => setNewWordLink(e.target.value)}
                        className="flex-1 text-xs bg-white border border-slate-200 focus:border-blue-500 rounded-lg px-2.5 py-1.5 outline-none font-semibold text-slate-700"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            if (newWordLink.trim()) {
                              setLessonWordLinks(prev => [...prev, newWordLink.trim()]);
                              setNewWordLink("");
                            }
                          }
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (newWordLink.trim()) {
                            setLessonWordLinks(prev => [...prev, newWordLink.trim()]);
                            setNewWordLink("");
                          }
                        }}
                        disabled={!newWordLink.trim()}
                        className="px-3 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-300 disabled:cursor-not-allowed text-white rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Thêm</span>
                      </button>
                    </div>

                    {lessonWordLinks.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {lessonWordLinks.map((lnk, idx) => (
                          <div key={idx} className="flex items-center gap-1 bg-white border border-slate-200 rounded-md px-2 py-1 text-[10px] text-slate-600 font-semibold shadow-sm max-w-full">
                            <Link className="w-3 h-3 text-blue-500 shrink-0" />
                            <a href={lnk} target="_blank" rel="noopener noreferrer" className="truncate hover:text-blue-600 hover:underline">
                              {lnk}
                            </a>
                            <button
                              type="button"
                              onClick={() => {
                                if (profile.role === "viewer") {
                                  alert("Bạn đang ở chế độ Người xem, không có quyền thực hiện chức năng xóa!");
                                  return;
                                }
                                setLessonWordLinks(prev => prev.filter((_, i) => i !== idx));
                              }}
                              className="text-slate-400 hover:text-red-500 shrink-0 ml-1"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* --- MỤC II: GIÁO ÁN POWERPOINT --- */}
                <div className="border border-slate-200 rounded-xl p-4 bg-white shadow-sm space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <h3 className="text-xs font-extrabold text-slate-800 flex items-center gap-2 tracking-wide">
                      <span className="text-amber-500 text-sm">Ⅱ.</span> GIÁO ÁN POWERPOINT STEM
                    </h3>
                    <label className="flex items-center gap-1 px-2.5 py-1 bg-amber-50 text-amber-700 hover:bg-amber-100 rounded-lg text-[10px] font-bold cursor-pointer transition">
                      <Upload className="w-3 h-3" />
                      <span>Tải giáo án lên</span>
                      <input 
                        type="file" 
                        className="hidden" 
                        accept=".txt,.doc,.docx,.pdf,.csv,.json,.md,.html,.ppt,.pptx,.xls,.xlsx,.png,.jpg,.jpeg,.gif,.svg" 
                        onChange={(e) => handleFileUpload(e, 'lessonPpt')} 
                      />
                    </label>
                  </div>

                  {uploadedLessonPptName && (
                    <div className="flex items-center justify-between bg-amber-50/50 border border-amber-150 rounded-xl p-3 shadow-sm">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 font-bold text-xs">
                          P
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-800 truncate">{uploadedLessonPptName}</p>
                          <p className="text-[10px] text-amber-600 font-semibold">Tập tin PowerPoint STEM</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setViewingFile({
                              name: uploadedLessonPptName,
                              content: lessonPpt,
                              type: 'lessonPpt',
                              label: 'Giáo án PowerPoint STEM',
                              fileObj: lessonPptFile
                            });
                            setEditedFileContent(lessonPpt);
                          }}
                          className="px-2.5 py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-[10px] font-bold transition flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Mở xem</span>
                        </button>
                        {lessonPptFile && (
                          <button
                            type="button"
                            onClick={() => handleDownloadFile(lessonPptFile)}
                            className="p-1.5 text-slate-500 hover:text-blue-600 dark:text-slate-400 hover:bg-slate-100 rounded-lg transition cursor-pointer"
                            title="Tải tệp tin gốc"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setUploadedLessonPptName("");
                            setLessonPpt("");
                            setLessonPptFile(null);
                          }}
                          className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-slate-100 transition"
                          title="Xóa tập tin"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}

                  <div 
                    onDragOver={(e) => { e.preventDefault(); setIsDragOverLessonPpt(true); }}
                    onDragLeave={() => setIsDragOverLessonPpt(false)}
                    onDrop={(e) => handleFileDrop(e, 'lessonPpt')}
                    className={`space-y-1 rounded-lg transition-all duration-200 ${isDragOverLessonPpt ? 'bg-amber-50/50 border-2 border-dashed border-amber-400 p-2' : ''}`}
                  >
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Nội dung giáo án năm học</label>
                    <textarea
                      value={lessonPpt}
                      onChange={(e) => setLessonPpt(e.target.value)}
                      placeholder="Nhập kịch bản slide giảng dạy, giáo án PowerPoint STEM năm học... Hoặc kéo thả file PowerPoint vào đây."
                      rows={4}
                      className="w-full text-xs bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-lg p-2.5 outline-none font-semibold text-slate-700 resize-none"
                    />
                  </div>

                  {/* Links for PPT */}
                  <div className="space-y-2 bg-slate-50 p-3 rounded-lg border border-slate-100">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                      <Link className="w-3 h-3 text-amber-500" />
                      <span>Chứa các đường liên kết bài giảng Slide trực tuyến (Canva, Slides, OneDrive...)</span>
                    </label>
                    
                    <div className="flex gap-2">
                      <input
                        type="url"
                        placeholder="Dán đường dẫn (URL) slide bài giảng tại đây..."
                        value={newPptLink}
                        onChange={(e) => setNewPptLink(e.target.value)}
                        className="flex-1 text-xs bg-white border border-slate-200 focus:border-blue-500 rounded-lg px-2.5 py-1.5 outline-none font-semibold text-slate-700"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            if (newPptLink.trim()) {
                              setLessonPptLinks(prev => [...prev, newPptLink.trim()]);
                              setNewPptLink("");
                            }
                          }
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (newPptLink.trim()) {
                            setLessonPptLinks(prev => [...prev, newPptLink.trim()]);
                            setNewPptLink("");
                          }
                        }}
                        disabled={!newPptLink.trim()}
                        className="px-3 bg-amber-600 hover:bg-amber-500 disabled:bg-slate-300 disabled:cursor-not-allowed text-white rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Thêm</span>
                      </button>
                    </div>

                    {lessonPptLinks.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {lessonPptLinks.map((lnk, idx) => (
                          <div key={idx} className="flex items-center gap-1 bg-white border border-slate-200 rounded-md px-2 py-1 text-[10px] text-slate-600 font-semibold shadow-sm max-w-full">
                            <Link className="w-3 h-3 text-amber-500 shrink-0" />
                            <a href={lnk} target="_blank" rel="noopener noreferrer" className="truncate hover:text-amber-600 hover:underline">
                              {lnk}
                            </a>
                            <button
                              type="button"
                              onClick={() => {
                                if (profile.role === "viewer") {
                                  alert("Bạn đang ở chế độ Người xem, không có quyền thực hiện chức năng xóa!");
                                  return;
                                }
                                setLessonPptLinks(prev => prev.filter((_, i) => i !== idx));
                              }}
                              className="text-slate-400 hover:text-red-500 shrink-0 ml-1"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* --- MỤC III: CÁC NỘI DUNG LỒNG GHÉP --- */}
                <div className="border border-slate-200 rounded-xl p-4 bg-white shadow-sm space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <h3 className="text-xs font-extrabold text-slate-800 flex items-center gap-2 tracking-wide">
                      <span className="text-emerald-500 text-sm">Ⅲ.</span> CÁC NỘI DUNG LỒNG GHÉP
                    </h3>
                    <label className="flex items-center gap-1 px-2.5 py-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg text-[10px] font-bold cursor-pointer transition">
                      <Upload className="w-3 h-3" />
                      <span>Tải giáo án lên</span>
                      <input 
                        type="file" 
                        className="hidden" 
                        accept=".txt,.doc,.docx,.pdf,.csv,.json,.md,.html,.ppt,.pptx,.xls,.xlsx,.png,.jpg,.jpeg,.gif,.svg" 
                        onChange={(e) => handleFileUpload(e, 'lessonIntegrated')} 
                      />
                    </label>
                  </div>

                  {uploadedLessonIntegratedName && (
                    <div className="flex items-center justify-between bg-emerald-50/50 border border-emerald-150 rounded-xl p-3 shadow-sm">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 font-bold text-xs">
                          I
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-800 truncate">{uploadedLessonIntegratedName}</p>
                          <p className="text-[10px] text-emerald-600 font-semibold">Tài liệu lồng ghép</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setViewingFile({
                              name: uploadedLessonIntegratedName,
                              content: lessonIntegrated,
                              type: 'lessonIntegrated',
                              label: 'Nội dung lồng ghép',
                              fileObj: lessonIntegratedFile
                            });
                            setEditedFileContent(lessonIntegrated);
                          }}
                          className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[10px] font-bold transition flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Mở xem</span>
                        </button>
                        {lessonIntegratedFile && (
                          <button
                            type="button"
                            onClick={() => handleDownloadFile(lessonIntegratedFile)}
                            className="p-1.5 text-slate-500 hover:text-blue-600 dark:text-slate-400 hover:bg-slate-100 rounded-lg transition cursor-pointer"
                            title="Tải tệp tin gốc"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setUploadedLessonIntegratedName("");
                            setLessonIntegrated("");
                            setLessonIntegratedFile(null);
                          }}
                          className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-slate-100 transition"
                          title="Xóa tập tin"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}

                  <div 
                    onDragOver={(e) => { e.preventDefault(); setIsDragOverLessonIntegrated(true); }}
                    onDragLeave={() => setIsDragOverLessonIntegrated(false)}
                    onDrop={(e) => handleFileDrop(e, 'lessonIntegrated')}
                    className={`space-y-1 rounded-lg transition-all duration-200 ${isDragOverLessonIntegrated ? 'bg-emerald-50/50 border-2 border-dashed border-emerald-400 p-2' : ''}`}
                  >
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Nội dung lồng ghép</label>
                    <textarea
                      value={lessonIntegrated}
                      onChange={(e) => setLessonIntegrated(e.target.value)}
                      placeholder="Ví dụ: Lồng ghép giáo dục đạo đức, kỹ năng sống, bảo vệ môi trường, bồi dưỡng học sinh... Hoặc kéo thả file vào đây."
                      rows={4}
                      className="w-full text-xs bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-lg p-2.5 outline-none font-semibold text-slate-700 resize-none"
                    />
                  </div>

                  {/* Links for Integrated */}
                  <div className="space-y-2 bg-slate-50 p-3 rounded-lg border border-slate-100">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                      <Link className="w-3 h-3 text-emerald-500" />
                      <span>Chứa các đường liên kết tài liệu lồng ghép tham khảo</span>
                    </label>
                    
                    <div className="flex gap-2">
                      <input
                        type="url"
                        placeholder="Dán đường dẫn tài liệu lồng ghép tại đây..."
                        value={newIntegratedLink}
                        onChange={(e) => setNewIntegratedLink(e.target.value)}
                        className="flex-1 text-xs bg-white border border-slate-200 focus:border-blue-500 rounded-lg px-2.5 py-1.5 outline-none font-semibold text-slate-700"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            if (newIntegratedLink.trim()) {
                              setLessonIntegratedLinks(prev => [...prev, newIntegratedLink.trim()]);
                              setNewIntegratedLink("");
                            }
                          }
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (newIntegratedLink.trim()) {
                            setLessonIntegratedLinks(prev => [...prev, newIntegratedLink.trim()]);
                            setNewIntegratedLink("");
                          }
                        }}
                        disabled={!newIntegratedLink.trim()}
                        className="px-3 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-300 disabled:cursor-not-allowed text-white rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Thêm</span>
                      </button>
                    </div>

                    {lessonIntegratedLinks.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {lessonIntegratedLinks.map((lnk, idx) => (
                          <div key={idx} className="flex items-center gap-1 bg-white border border-slate-200 rounded-md px-2 py-1 text-[10px] text-slate-600 font-semibold shadow-sm max-w-full">
                            <Link className="w-3 h-3 text-emerald-500 shrink-0" />
                            <a href={lnk} target="_blank" rel="noopener noreferrer" className="truncate hover:text-emerald-600 hover:underline">
                              {lnk}
                            </a>
                            <button
                              type="button"
                              onClick={() => {
                                if (profile.role === "viewer") {
                                  alert("Bạn đang ở chế độ Người xem, không có quyền thực hiện chức năng xóa!");
                                  return;
                                }
                                setLessonIntegratedLinks(prev => prev.filter((_, i) => i !== idx));
                              }}
                              className="text-slate-400 hover:text-red-500 shrink-0 ml-1"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        <button
          onClick={handleGenerate}
          disabled={isGenerating}
          id="generate-professional-btn"
          className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-300 text-white font-bold py-3 px-4 rounded-xl shadow-md transition duration-150 cursor-pointer text-xs mt-4"
        >
          {isGenerating ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : (
            <Sparkles className="w-4 h-4 animate-bounce" />
          )}
          <span>{isGenerating ? "AI đang lập văn bản..." : "Tạo Hồ sơ bằng Trợ lý AI"}</span>
        </button>
      </div>

      {/* Right Output Viewer Column */}
      <div className="flex-1 bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col h-full shadow-sm">
        
        {/* View Header */}
        <div className="px-6 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <LayoutList className="w-4 h-4 text-slate-400 shrink-0" />
            <h4 className="text-xs font-bold text-slate-700 truncate">{activeDocTitle || "Bản xem trước hồ sơ chuyên môn"}</h4>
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

        {/* Output pane */}
        <div className="flex-1 overflow-y-auto p-8 bg-slate-50/50">
          {isGenerating ? (
            <div className="h-full flex flex-col items-center justify-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center animate-spin">
                <RefreshCw className="w-6 h-6" />
              </div>
              <p className="text-xs font-bold text-slate-700 animate-pulse">Trợ lý AI đang soạn lập hồ sơ...</p>
              <p className="text-[10px] text-slate-400 font-medium">Kế hoạch, biên bản họp tổ được thiết lập đúng bố cục hành chính sư phạm Việt Nam.</p>
            </div>
          ) : generatedText ? (
            <div className="max-w-3xl mx-auto bg-white border border-slate-150 p-8 rounded-2xl shadow-sm space-y-1">
              {renderContentAsHtml(generatedText)}
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-6">
              <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
                <ClipboardList className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-slate-800">Quản lý Hồ sơ Chuyên môn AI</h4>
              <p className="text-xs text-slate-400 max-w-sm mt-1">
                Hãy tùy biến cấu hình chi tiết và bấm **Tạo Hồ sơ bằng Trợ lý AI** để tạo các biên bản, kế hoạch sư phạm đúng thông tư hành chính.
              </p>
            </div>
          )}
        </div>

        {/* Action instruction box */}
        {generatedText && (
          <form onSubmit={handleRefine} className="p-3 bg-slate-100 border-t border-slate-200 shrink-0 flex gap-2">
            <input
              type="text"
              value={refineInput}
              onChange={(e) => setRefineInput(e.target.value)}
              placeholder="Nhập yêu cầu hiệu chỉnh biên bản/kế hoạch (ví dụ: 'Hãy bổ sung thư ký cuộc họp là cô Trần Thị Bình', 'Thêm danh mục nhiệm vụ tuần 4'...)"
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

      {/* DOCUMENT VIEWER & EDITOR MODAL */}
      {viewingFile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-4xl h-[85vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
            
            {/* Modal Header */}
            <div className="px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-blue-600 dark:text-blue-400">
                    {viewingFile.label}
                  </span>
                  <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                    Tập tin: <span className="text-slate-600 dark:text-slate-300 font-medium">{viewingFile.name}</span>
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewingFile(null)}
                className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Tabs for Binary Files */}
            {viewingFile.fileObj && (
              <div className="px-6 bg-slate-50 dark:bg-slate-900/40 border-b border-slate-100 dark:border-slate-800 flex gap-4 shrink-0">
                <button
                  type="button"
                  onClick={() => setModalTab('preview')}
                  className={`py-3 text-xs font-bold border-b-2 transition cursor-pointer flex items-center gap-1.5 ${
                    modalTab === 'preview'
                      ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                      : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  Bản xem trực tiếp (Preview)
                </button>
                <button
                  type="button"
                  onClick={() => setModalTab('editor')}
                  className={`py-3 text-xs font-bold border-b-2 transition cursor-pointer flex items-center gap-1.5 ${
                    modalTab === 'editor'
                      ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                      : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Trình soạn mô tả & tóm tắt văn bản
                </button>
              </div>
            )}

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-4 min-h-0">
              
              {/* Tab 1: PREVIEW MODE */}
              {modalTab === 'preview' && viewingFile.fileObj && (
                <div className="flex-1 flex flex-col min-h-0 h-full">
                  {pdfUrl ? (
                    <div className="flex-1 flex flex-col h-full bg-slate-100 dark:bg-slate-950 rounded-xl p-1 relative min-h-[350px]">
                      <iframe
                        src={pdfUrl}
                        className="w-full h-full rounded-lg border-none"
                        title="PDF File Preview"
                      />
                    </div>
                  ) : imageUrl ? (
                    <div className="flex-1 flex items-center justify-center bg-slate-50 dark:bg-slate-950/20 border border-slate-200/60 dark:border-slate-800 rounded-xl p-6 overflow-auto min-h-[300px]">
                      <img
                        src={imageUrl}
                        alt={viewingFile.name}
                        referrerPolicy="no-referrer"
                        className="max-h-[50vh] max-w-full rounded-lg shadow-md object-contain"
                      />
                    </div>
                  ) : (
                    /* High-fidelity visual station for binary office/excel/ppt/word files */
                    <div className="flex-1 flex flex-col items-center justify-center text-center p-8 border border-slate-150 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 rounded-2xl space-y-5">
                      <div className="w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shadow-sm">
                        <FileText className="w-8 h-8 animate-pulse" />
                      </div>
                      
                      <div className="space-y-2 max-w-md">
                        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                          Trạm Tài liệu đính kèm chuyên môn
                        </h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                          Tập tin <span className="font-bold text-slate-700 dark:text-slate-300">{viewingFile.name}</span> đã được tải lên thành công. Trình duyệt không hỗ trợ mở xem trực tiếp định dạng nhị phân này tại chỗ.
                        </p>
                      </div>

                      {/* File Metadata Details Card */}
                      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 w-full max-w-md text-left space-y-2 shadow-sm text-xs">
                        <div className="flex justify-between border-b border-slate-100 dark:border-slate-800 pb-1.5">
                          <span className="text-slate-400 font-semibold">Tên tập tin:</span>
                          <span className="text-slate-800 dark:text-slate-200 font-bold truncate max-w-[200px]" title={viewingFile.name}>{viewingFile.name}</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-100 dark:border-slate-800 pb-1.5">
                          <span className="text-slate-400 font-semibold">Loại định dạng:</span>
                          <span className="text-blue-600 dark:text-blue-400 font-bold">
                            {viewingFile.name.split('.').pop()?.toUpperCase() || 'Nhị phân'}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400 font-semibold">Dung lượng:</span>
                          <span className="text-slate-800 dark:text-slate-200 font-bold">
                            {(viewingFile.fileObj.size / (1024 * 1024)).toFixed(2)} MB
                          </span>
                        </div>
                      </div>

                      {/* Download Action Trigger Button */}
                      <button
                        type="button"
                        onClick={() => handleDownloadFile(viewingFile.fileObj!)}
                        className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-xs shadow-md hover:shadow transition flex items-center gap-2 cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                        <span>Tải về tập tin gốc</span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Tab 2: TEXT EDITOR MODE */}
              {(modalTab === 'editor' || !viewingFile.fileObj) && (
                <>
                  {/* Find & Replace Bar */}
                  <div className="bg-slate-50 dark:bg-slate-950/30 border border-slate-200/60 dark:border-slate-800/60 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 shrink-0">
                    <div className="flex items-center gap-2 flex-1 min-w-[280px]">
                      <Search className="w-4 h-4 text-slate-400 shrink-0" />
                      <input
                        type="text"
                        placeholder="Tìm cụm từ..."
                        value={findText}
                        onChange={(e) => setFindText(e.target.value)}
                        className="flex-1 min-w-0 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1.5 outline-none font-semibold text-slate-700 dark:text-slate-200"
                      />
                      <span className="text-slate-300 dark:text-slate-700">→</span>
                      <input
                        type="text"
                        placeholder="Thay thế bằng..."
                        value={replaceText}
                        onChange={(e) => setReplaceText(e.target.value)}
                        className="flex-1 min-w-0 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1.5 outline-none font-semibold text-slate-700 dark:text-slate-200"
                      />
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          if (!findText) return;
                          const newContent = editedFileContent.replaceAll(findText, replaceText);
                          setEditedFileContent(newContent);
                        }}
                        disabled={!findText}
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-200 disabled:dark:bg-slate-800 disabled:text-slate-400 disabled:cursor-not-allowed text-white rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Thay thế toàn bộ</span>
                      </button>
                    </div>
                  </div>

                  {/* Text Editor Pane */}
                  <div className="flex-1 flex flex-col min-h-[300px]">
                    <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                      Nội dung tóm tắt / Ghi chú ngữ cảnh AI
                    </label>
                    <textarea
                      value={editedFileContent}
                      onChange={(e) => setEditedFileContent(e.target.value)}
                      placeholder="Nội dung tóm tắt văn bản trống..."
                      className="flex-1 w-full text-xs bg-slate-50 dark:bg-slate-950/20 border border-slate-200 dark:border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 rounded-xl p-4 outline-none font-mono text-slate-800 dark:text-slate-200 resize-none h-full leading-relaxed min-h-[250px]"
                    />
                  </div>
                </>
              )}

            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0">
              <span className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold">
                Ký tự: {editedFileContent.length} | Dòng: {editedFileContent.split('\n').length}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setViewingFile(null)}
                  className="px-4 py-2 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-200 transition cursor-pointer"
                >
                  Hủy bỏ
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (viewingFile.type === 'docInfo') setPlDocInfo(editedFileContent);
                    else if (viewingFile.type === 'template') setPlTemplate(editedFileContent);
                    else if (viewingFile.type === 'miDocInfo') setMiDocInfo(editedFileContent);
                    else if (viewingFile.type === 'miTemplate') setMiTemplate(editedFileContent);
                    else if (viewingFile.type === 'reDocInfo') setReDocInfo(editedFileContent);
                    else if (viewingFile.type === 'reTemplate') setReTemplate(editedFileContent);
                    else if (viewingFile.type === 'lessonWord') setLessonWord(editedFileContent);
                    else if (viewingFile.type === 'lessonPpt') setLessonPpt(editedFileContent);
                    else if (viewingFile.type === 'lessonIntegrated') setLessonIntegrated(editedFileContent);
                    
                    setViewingFile(null);
                  }}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition shadow-sm cursor-pointer flex items-center gap-1"
                >
                  <Check className="w-4 h-4" />
                  <span>Lưu thay đổi</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
