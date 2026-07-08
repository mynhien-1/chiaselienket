/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import { 
  Sparkles, Send, RefreshCw, FileText, Download, Copy, Trash2, 
  Smile, User, Zap, ChevronRight, CornerDownRight, Check
} from "lucide-react";
import { ChatMessage, UserProfile } from "../types";
import { chatWithAI } from "../lib/api";

interface AIConsultantProps {
  profile: UserProfile;
  initialQuery?: string;
  isSimulatedMode: boolean;
  onSaveGeneratedDoc: (title: string, content: string, type: string) => void;
}

export default function AIConsultant({
  profile,
  initialQuery = "",
  isSimulatedMode,
  onSaveGeneratedDoc
}: AIConsultantProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      sender: "ai",
      text: `Xin kính chào thầy/cô **${profile.name}**! Tôi là **Cố vấn Chuyên môn AI** của thầy cô.

Tôi được đào tạo chuyên sâu về **Chương trình Giáo dục Phổ thông 2018**, bộ sách **${profile.books}**, cùng các Thông tư đánh giá tiểu học tại Việt Nam.

Tôi có thể hỗ trợ thầy cô các nội dung:
- *Tư vấn phương pháp dạy học tích cực (STEM, Trải nghiệm, Thảo luận nhóm)*
- *Giải đáp vướng mắc chuyên môn hành chính hoặc sinh hoạt chuyên đề*
- *Hỗ trợ chỉnh sửa và tối ưu hóa nội dung giáo án có sẵn*
- *Phát triển câu hỏi phân hóa học sinh phù hợp các mức độ của Thông tư 27*

Thầy cô cần tôi hỗ trợ nội dung chuyên môn gì hôm nay ạ?`,
      timestamp: new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }),
    }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [savedIndex, setSavedIndex] = useState<number | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Suggested quick prompts
  const quickQuestions = [
    { text: "Ý tưởng sinh hoạt chuyên môn khối lớp", query: "Gợi ý 3 chủ đề sinh hoạt chuyên môn sáng tạo cho tổ chuyên môn Tiểu học" },
    { text: "Làm thế nào để tích hợp STEM môn Toán?", query: "Hướng dẫn các nguyên tắc cốt lõi khi thiết kế bài dạy Toán lớp 2 tích hợp STEM" },
    { text: "Tư vấn thiết kế phiếu học tập sáng tạo", query: "Gợi ý cách thiết kế phiếu học tập thu hút học sinh tiểu học không bị nhàm chán" },
  ];

  // Auto-scroll on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Handle initial query if passed from Dashboard
  useEffect(() => {
    if (initialQuery) {
      handleSendPrompt(initialQuery);
    }
  }, [initialQuery]);

  const handleSendPrompt = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMessage: ChatMessage = {
      id: "msg_" + Date.now(),
      sender: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await chatWithAI([...messages, userMessage], "Cố vấn AI");
      
      const aiResponse: ChatMessage = {
        id: "ai_" + Date.now(),
        sender: "ai",
        text: response.text,
        timestamp: new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, aiResponse]);
    } catch (error) {
      console.error("AI Assistant error:", error);
      const errorMsg: ChatMessage = {
        id: "err_" + Date.now(),
        sender: "ai",
        text: "Thành thật xin lỗi thầy cô, hệ thống đang bận hoặc có lỗi kết nối máy chủ. Thầy cô vui lòng kiểm tra lại kết nối mạng hoặc thử lại trong giây lát.",
        timestamp: new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendPrompt(input);
  };

  // Modifier Actions on last AI response
  const handleModifyLastAIResponse = async (instruction: string) => {
    // Find last AI response
    const lastAIIdx = [...messages].reverse().findIndex(m => m.sender === "ai");
    if (lastAIIdx === -1) return;
    const realIdx = messages.length - 1 - lastAIIdx;
    const originalText = messages[realIdx].text;

    setIsLoading(true);
    try {
      const modifierPrompt = `Yêu cầu hiệu chỉnh văn bản:
Hãy thực hiện hiệu chỉnh sau: "${instruction}" trên đoạn văn bản này:
"""
${originalText}
"""
Giữ nguyên định dạng Markdown chuyên nghiệp và chuẩn mực sư phạm.`;

      const response = await chatWithAI([...messages, { id: "mod", sender: "user", text: modifierPrompt, timestamp: "" }], "Hiệu chỉnh văn bản");
      
      const modifiedMessage: ChatMessage = {
        id: "ai_mod_" + Date.now(),
        sender: "ai",
        text: response.text,
        timestamp: new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, modifiedMessage]);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 1500);
  };

  const handleSaveToWorkspace = (text: string, index: number) => {
    // Infer title from first line or use default
    const lines = text.split("\n");
    let title = "Tài liệu Cố vấn AI tạo ngày " + new Date().toLocaleDateString("vi-VN");
    for (let line of lines) {
      const clean = line.replace(/[#*`_-]/g, "").trim();
      if (clean.length > 5) {
        title = clean.slice(0, 50);
        break;
      }
    }
    onSaveGeneratedDoc(title, text, "other");
    setSavedIndex(index);
    setTimeout(() => setSavedIndex(null), 1500);
  };

  // Render markdown helper simply
  const renderTextContent = (text: string) => {
    return text.split("\n").map((line, i) => {
      if (line.startsWith("### ")) {
        return <h3 key={i} className="text-base font-bold text-slate-800 mt-4 mb-2 font-display">{line.replace("### ", "")}</h3>;
      }
      if (line.startsWith("#### ")) {
        return <h4 key={i} className="text-sm font-bold text-slate-800 mt-3 mb-1.5 font-display">{line.replace("#### ", "")}</h4>;
      }
      if (line.startsWith("## ")) {
        return <h2 key={i} className="text-lg font-bold text-slate-900 mt-5 mb-2.5 font-display border-b border-slate-100 pb-1">{line.replace("## ", "")}</h2>;
      }
      if (line.startsWith("- ") || line.startsWith("* ")) {
        return <li key={i} className="text-xs text-slate-600 ml-4 list-disc mb-1 leading-relaxed">{line.substring(2)}</li>;
      }
      if (line.startsWith("1. ") || line.startsWith("2. ") || line.startsWith("3. ")) {
        return <li key={i} className="text-xs text-slate-600 ml-4 list-decimal mb-1 leading-relaxed">{line.substring(3)}</li>;
      }
      if (line.startsWith("> ")) {
        return <blockquote key={i} className="border-l-4 border-blue-500 bg-blue-50/50 p-2 text-xs italic text-slate-600 my-2 rounded">{line.replace("> ", "")}</blockquote>;
      }
      if (line.trim() === "---") {
        return <hr key={i} className="my-4 border-slate-100" />;
      }
      return <p key={i} className="text-xs text-slate-600 leading-relaxed mb-2 min-h-[4px]">{line}</p>;
    });
  };

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col md:flex-row gap-6 animate-fade-in text-left">
      
      {/* Left chat container */}
      <div className="flex-1 flex flex-col bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden h-full">
        {/* Header bar */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
              <Sparkles className="w-4 h-4 animate-pulse" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-sm font-display">Phòng cố vấn chuyên môn</h3>
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                <span className="text-[10px] text-slate-500 font-medium">
                  {isSimulatedMode ? "Simulated Mode" : "Đồng hành 24/7"}
                </span>
              </div>
            </div>
          </div>

          <div className="text-xs px-2.5 py-1 rounded bg-slate-200 text-slate-600 font-mono font-bold">
            {profile.books}
          </div>
        </div>

        {/* Message Log */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.map((msg, idx) => (
            <div
              key={msg.id || idx}
              className={`flex gap-4 ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
            >
              {msg.sender === "ai" && (
                <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
              )}

              <div className={`max-w-[85%] space-y-1 ${msg.sender === "user" ? "text-right" : "text-left"}`}>
                <div
                  className={`p-4 rounded-2xl text-slate-800 text-xs shadow-sm ${
                    msg.sender === "user"
                      ? "bg-blue-600 text-white rounded-tr-none"
                      : "bg-slate-50 border border-slate-200/80 rounded-tl-none"
                  }`}
                >
                  {msg.sender === "user" ? (
                    <p className="whitespace-pre-line text-xs leading-relaxed">{msg.text}</p>
                  ) : (
                    <div className="space-y-1">
                      {renderTextContent(msg.text)}
                    </div>
                  )}
                </div>

                {/* Message action buttons */}
                <div className="flex items-center gap-2 px-1 text-[10px] text-slate-400">
                  <span>{msg.timestamp}</span>
                  {msg.sender === "ai" && (
                    <>
                      <span>•</span>
                      <button
                        onClick={() => handleCopyToClipboard(msg.text, idx)}
                        className="hover:text-blue-600 transition flex items-center gap-1 cursor-pointer"
                      >
                        {copiedIndex === idx ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedIndex === idx ? "Đã sao chép" : "Sao chép"}</span>
                      </button>
                      <span>•</span>
                      <button
                        onClick={() => handleSaveToWorkspace(msg.text, idx)}
                        className="hover:text-blue-600 transition flex items-center gap-1 cursor-pointer"
                      >
                        {savedIndex === idx ? <Check className="w-3 h-3 text-emerald-500" /> : <FileText className="w-3 h-3" />}
                        <span>{savedIndex === idx ? "Đã lưu trữ" : "Lưu vào Thư viện"}</span>
                      </button>
                    </>
                  )}
                </div>
              </div>

              {msg.sender === "user" && (
                <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex gap-4 justify-start">
              <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0 animate-spin">
                <RefreshCw className="w-4 h-4" />
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-2xl rounded-tl-none p-4 max-w-[80%] text-left shadow-sm">
                <div className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" />
                  <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce [animation-delay:0.2s]" />
                  <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce [animation-delay:0.4s]" />
                </div>
                <p className="text-[11px] text-slate-400 mt-1.5 font-medium">Trợ lý AI đang tư duy chuyên môn...</p>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Action input panel */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 shrink-0 space-y-3">
          {/* AI Response Modifier Toolbox - Always visible to easily refine */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mr-1">Tinh chỉnh nhanh câu trả lời:</span>
            <button
              onClick={() => handleModifyLastAIResponse("Hãy rút gọn câu trả lời ngắn gọn và tập trung hơn.")}
              disabled={isLoading}
              className="text-[10px] font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg px-2 py-1 transition cursor-pointer"
            >
              ✂️ Rút gọn
            </button>
            <button
              onClick={() => handleModifyLastAIResponse("Hãy mở rộng thêm chi tiết và cung cấp ví dụ minh họa thực tế.")}
              disabled={isLoading}
              className="text-[10px] font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg px-2 py-1 transition cursor-pointer"
            >
              📝 Mở rộng
            </button>
            <button
              onClick={() => handleModifyLastAIResponse("Hiệu chỉnh văn phong trang trọng, chuẩn mực sư phạm chính quy Việt Nam.")}
              disabled={isLoading}
              className="text-[10px] font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg px-2 py-1 transition cursor-pointer"
            >
              👔 Chuyên nghiệp hơn
            </button>
            <button
              onClick={() => handleModifyLastAIResponse("Làm cho ngôn từ dễ hiểu hơn, giải thích mộc mạc và trực quan.")}
              disabled={isLoading}
              className="text-[10px] font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg px-2 py-1 transition cursor-pointer"
            >
              💡 Dễ hiểu hơn
            </button>
            <button
              onClick={() => handleModifyLastAIResponse("Phù hợp đặc thù tâm lý và khả năng nhận thức của học sinh Tiểu học.")}
              disabled={isLoading}
              className="text-[10px] font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg px-2 py-1 transition cursor-pointer"
            >
              🌸 Phù hợp Tiểu học
            </button>
          </div>

          <form onSubmit={handleSendMessage} className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Hỏi Cố vấn AI về giáo án, hoạt động dạy học, hồ sơ..."
              className="flex-1 bg-white border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 rounded-xl px-4 py-2.5 text-xs outline-none transition"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              id="send-consultant-btn"
              className="bg-blue-600 hover:bg-blue-500 disabled:bg-slate-300 text-white p-2.5 rounded-xl transition cursor-pointer active:scale-95 flex items-center justify-center shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>

      {/* Right helper panel: Quick suggested prompt queries */}
      <div className="w-full md:w-64 bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col justify-between space-y-4 shrink-0">
        <div className="space-y-4 text-left">
          <div className="flex items-center gap-1.5 text-slate-700">
            <Zap className="w-4 h-4 text-amber-500" />
            <h4 className="text-xs font-bold font-display uppercase tracking-wider">Mẫu thảo luận gợi ý</h4>
          </div>
          <p className="text-[11px] text-slate-500 leading-normal">Nhấp vào một câu hỏi mẫu dưới đây để bắt đầu làm việc ngay cùng Cố vấn AI:</p>
          
          <div className="space-y-2">
            {quickQuestions.map((q, i) => (
              <button
                key={i}
                onClick={() => handleSendPrompt(q.query)}
                disabled={isLoading}
                className="w-full text-left p-2.5 text-[11px] bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-200 text-slate-700 rounded-lg transition font-medium leading-relaxed cursor-pointer block"
              >
                {q.text}
              </button>
            ))}
          </div>
        </div>

        <div className="p-3 bg-blue-50 rounded-xl border border-blue-100 text-[11px] text-blue-700 leading-normal">
          <strong>Bộ nhớ ghi nhớ:</strong> Trợ lý AI tự động áp dụng thông tin Khối lớp (<strong>{profile.grade}</strong>) và Bộ sách giảng dạy (<strong>{profile.books}</strong>) của thầy cô để trả lời.
        </div>
      </div>

    </div>
  );
}
