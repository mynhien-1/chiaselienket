/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

const isESM = typeof import.meta !== "undefined" && typeof import.meta.url !== "undefined";
const resolvedFilename = isESM ? fileURLToPath(import.meta.url) : (typeof __filename !== "undefined" ? __filename : "");
const resolvedDirname = isESM ? path.dirname(resolvedFilename) : (typeof __dirname !== "undefined" ? __dirname : "");

const app = express();
const PORT = 3000;

// Middleware for parsing JSON
app.use(express.json({ limit: "50mb" }));

// Initialize Gemini Client Lazily and Safely
let aiClient: GoogleGenAI | null = null;
const API_KEY = process.env.GEMINI_API_KEY || "";

function getGeminiClient(): GoogleGenAI | null {
  if (aiClient) return aiClient;
  if (API_KEY && API_KEY !== "MY_GEMINI_API_KEY") {
    try {
      aiClient = new GoogleGenAI({
        apiKey: API_KEY,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
      console.log("Gemini API Client initialized successfully.");
    } catch (error) {
      console.error("Failed to initialize Gemini API Client:", error);
    }
  }
  return aiClient;
}

// Global In-Memory Store with JSON File Persistence
const DATA_DIR = path.join(process.cwd(), "data");
const PROFILE_FILE = path.join(DATA_DIR, "profile.json");
const DOCUMENTS_FILE = path.join(DATA_DIR, "documents.json");
const CALENDAR_FILE = path.join(DATA_DIR, "calendar.json");
const PROMPTS_FILE = path.join(DATA_DIR, "prompts.json");

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Initial/Mock Data
const DEFAULT_PROFILE = {
  name: "Nguyễn Văn An",
  school: "Trường Tiểu học Nguyễn Huệ",
  grade: "Khối 2",
  role: "teacher",
  year: "2025-2026",
  books: "Kết nối tri thức với cuộc sống",
  email: "mynhienbobeo@gmail.com",
  avatarUrl: "",
};

const DEFAULT_PROMPTS = [
  {
    id: "p1",
    title: "Soạn giáo án tích hợp STEM",
    category: "lesson",
    description: "Hướng dẫn soạn giáo án một tiết học tích hợp khoa học và kỹ thuật (STEM) hấp dẫn.",
    content: "Hãy soạn một giáo án tích hợp STEM chi tiết cho lớp {grade}, môn {subject}, bài học '{lesson}'. Sử dụng bộ sách '{books}'. Đảm bảo có mục tiêu phát triển phẩm chất, năng lực của học sinh và 4 bước hoạt động cụ thể.",
    isFavorite: true,
  },
  {
    id: "p2",
    title: "Tạo câu hỏi trắc nghiệm thực tế",
    category: "exam",
    description: "Biên soạn các câu hỏi trắc nghiệm gắn liền với đời sống thực tiễn cho học sinh.",
    content: "Hãy soạn {count} câu hỏi trắc nghiệm và đáp án chi tiết cho môn {subject} lớp {grade}. Các câu hỏi cần thiết kế dựa trên các tình huống thực tế đời sống hằng ngày của học sinh Việt Nam để kiểm tra năng lực vận dụng.",
    isFavorite: false,
  },
  {
    id: "p3",
    title: "Nhận xét học sinh xuất sắc rụt rè",
    category: "comments",
    description: "Mẫu nhận xét học tập xuất sắc nhưng cần khuyến khích sự tích cực tham gia.",
    content: "Hãy viết 3 mẫu nhận xét ngắn gọn, mang tính động viên và định hướng sư phạm cho một học sinh lớp {grade} có kết quả học tập tốt nhưng còn rụt rè, ít phát biểu xây dựng bài. Phù hợp văn phong thông tư 27.",
    isFavorite: true,
  },
  {
    id: "p4",
    title: "Biên bản họp tổ triển khai chuyên đề",
    category: "professional",
    description: "Mẫu biên bản họp tổ chuyên môn Tiểu học bàn luận về giải pháp nâng cao chất lượng dạy học.",
    content: "Hãy soạn một mẫu biên bản họp tổ chuyên môn Tiểu học chi tiết bàn về chuyên đề: 'Đổi mới phương pháp dạy học môn Toán và Tiếng Việt lớp {grade} theo bộ sách {books}'.",
    isFavorite: false,
  },
  {
    id: "p5",
    title: "Bảng ý tưởng thiết kế Canva",
    category: "canva",
    description: "Gợi ý prompt tạo slide giáo án sinh động trên Canva.",
    content: "Tạo 5 ý tưởng prompt hình ảnh và bố cục để thiết kế bài giảng PowerPoint sinh động cho bài '{lesson}' môn {subject} lớp {grade} trên Canva.",
    isFavorite: false,
  },
];

const DEFAULT_CALENDAR = [
  {
    id: "c1",
    title: "Họp Tổ chuyên môn triển khai Chuyên đề",
    date: new Date().toISOString().split("T")[0],
    time: "14:00",
    type: "meeting",
    description: "Thảo luận đổi mới phương pháp dạy học Tiếng Việt và Toán lớp 2 bộ Kết nối tri thức.",
  },
  {
    id: "c2",
    title: "Dự giờ lớp cô Lan - Tiết Toán bài 15",
    date: new Date(Date.now() + 86400000).toISOString().split("T")[0],
    time: "08:30",
    type: "class",
    description: "Dự giờ đồng nghiệp lấy minh chứng hồ sơ chuyên môn học kỳ 1.",
  },
];

const DEFAULT_DOCUMENTS = [
  {
    id: "d1",
    title: "Giáo án mẫu: Toán Lớp 2 - Bài 15: Ki-lô-gam (Tiết 1)",
    type: "lesson-plan",
    content: `### GIÁO ÁN TOÁN LỚP 2
**Chủ đề:** Đo lường
**Bài 15:** Ki-lô-gam (Tiết 1)
**Bộ sách:** Kết nối tri thức với cuộc sống

---

#### I. MỤC TIÊU:
1. **Kiến thức, kĩ năng:**
   - Học sinh bước đầu nhận biết về đơn vị khối lượng: ki-lô-gam (kg).
   - Biết đọc, viết số đo khối lượng kèm đơn vị kg.
   - Biết sử dụng cân đĩa, cân đồng hồ để xác định khối lượng một số đồ vật quen thuộc.
2. **Năng lực chung:**
   - Năng lực giao tiếp toán học (phát biểu ý kiến, trao đổi thảo luận nhóm).
   - Năng lực giải quyết vấn đề toán học thông qua các trò chơi thực tế.
3. **Phẩm chất:**
   - Chăm chỉ học tập, hứng thú tham gia các trò chơi tập thể.

#### II. CHUẨN BỊ:
- Giáo viên: Cân đĩa, một số đồ vật nặng 1kg (gói đường, hộp sữa), một vài quả cân.
- Học sinh: SGK, bảng con.

#### III. CÁC HOẠT ĐỘNG DẠY HỌC CHỦ YẾU:
1. **Hoạt động khởi động (5 phút): Trò chơi "Cái gì nặng hơn?"**
   - GV giơ 1 quyển sách Toán và 1 chiếc bút chì, yêu cầu HS phán đoán vật nào nặng hơn.
   - HS nêu ý kiến nhanh. GV dẫn dắt vào bài mới về khối lượng.
2. **Hoạt động Khám phá (15 phút):**
   - GV giới thiệu chiếc cân đĩa và khái niệm nặng hơn, nhẹ hơn, bằng nhau.
   - GV giới thiệu đơn vị ki-lô-gam (viết tắt là kg).
   - GV thực hành đặt quả cân 1kg lên đĩa cân, cho học sinh đọc.
3. **Hoạt động Luyện tập, thực hành (15 phút):**
   - Thực hành đọc số đo trên một số hình vẽ cân đồng hồ trong SGK.
   - Học sinh viết kí hiệu "kg" vào bảng con.
4. **Hoạt động vận dụng, củng cố (5 phút):**
   - Trò chơi "Ai nhanh mắt": GV đặt các đồ vật lên cân, HS đọc nhanh số đo khối lượng.
   - Dặn dò HS về nhà quan sát các vật dụng cân nặng tại nhà (gói gạo, bao đường...).`,
    grade: "Khối 2",
    book: "Kết nối tri thức với cuộc sống",
    subject: "Toán",
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    updatedAt: new Date(Date.now() - 172800000).toISOString(),
    versions: [],
    isFavorite: true,
  },
  {
    id: "d2",
    title: "Đề thi Giữa học kỳ 1 môn Tiếng Việt - Lớp 2",
    type: "exam",
    content: `### ĐỀ KIỂM TRA GIỮA HỌC KỲ I - MÔN TIẾNG VIỆT LỚP 2
**Thời gian làm bài:** 40 phút
**Bộ sách:** Kết nối tri thức với cuộc sống

---

#### PHẦN I. ĐỌC THẦM VÀ LÀM BÀI TẬP (4,0 điểm)
Đọc thầm bài khóa "Người thầy đầu tiên" trong sách giáo khoa và chọn đáp án đúng:

1. **Từ nào sau đây chỉ đức tính quý báu của thầy cô giáo?**
   - A. Nghiêm khắc
   - B. Bao dung, tận tụy
   - C. Nhanh nhẹn
   - D. Kiên nhẫn

2. **Dấu câu nào dùng để kết thúc câu kể?**
   - A. Dấu chấm hỏi (?)
   - B. Dấu chấm (.)
   - C. Dấu phẩy (,)
   - D. Dấu chấm than (!)

#### PHẦN II. VIẾT (6,0 điểm)
1. **Chính tả Nghe - viết (2,0 điểm):**
   - Giáo viên đọc bài "Trường tiểu học mến yêu" (đoạn từ đầu đến học tập vui vẻ) cho học sinh viết.
2. **Tập làm văn (4,0 điểm):**
   - Em hãy viết từ 3 đến 5 câu kể về một người bạn thân thiết nhất của em ở trường lớp.

---

### ĐÁP ÁN & THANG ĐIỂM
- Phần Đọc thầm: Câu 1 chọn B (2đ), Câu 2 chọn B (2đ).
- Phần Viết: Chấm theo tiêu chuẩn chữ viết, độ chính xác chính tả và cấu trúc câu tập làm văn sinh động, đủ số câu quy định.`,
    grade: "Khối 2",
    book: "Kết nối tri thức với cuộc sống",
    subject: "Tiếng Việt",
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
    versions: [],
    isFavorite: false,
  },
];

// Helper functions for loading/saving data safely
function readJSONFile(filePath: string, defaultData: any) {
  try {
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, "utf-8");
      return JSON.parse(content);
    }
  } catch (err) {
    console.error(`Error reading ${filePath}:`, err);
  }
  // If reading fails or file doesn't exist, write default data and return it
  writeJSONFile(filePath, defaultData);
  return defaultData;
}

function writeJSONFile(filePath: string, data: any) {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error(`Error writing ${filePath}:`, err);
  }
}

// REST Endpoints
app.get("/api/status", (req, res) => {
  res.json({
    hasApiKey: !!API_KEY && API_KEY !== "MY_GEMINI_API_KEY",
    mode: (API_KEY && API_KEY !== "MY_GEMINI_API_KEY") ? "Live Gemini API" : "Simulated AI Mode",
    time: new Date().toISOString(),
  });
});

app.get("/api/profile", (req, res) => {
  const profile = readJSONFile(PROFILE_FILE, DEFAULT_PROFILE);
  res.json(profile);
});

app.post("/api/profile", (req, res) => {
  const profile = req.body;
  writeJSONFile(PROFILE_FILE, profile);
  res.json({ status: "success", data: profile });
});

app.get("/api/documents", (req, res) => {
  const docs = readJSONFile(DOCUMENTS_FILE, DEFAULT_DOCUMENTS);
  res.json(docs);
});

app.post("/api/documents", (req, res) => {
  const newDoc = req.body;
  const docs = readJSONFile(DOCUMENTS_FILE, DEFAULT_DOCUMENTS);
  const existingIdx = docs.findIndex((d: any) => d.id === newDoc.id);

  if (existingIdx !== -1) {
    // If we're updating a document, save a history version first if content changed
    const currentDoc = docs[existingIdx];
    if (currentDoc.content !== newDoc.content && !newDoc.isAutoSaveOnly) {
      if (!currentDoc.versions) currentDoc.versions = [];
      currentDoc.versions.unshift({
        id: "v_" + Date.now(),
        title: currentDoc.title,
        content: currentDoc.content,
        createdAt: currentDoc.updatedAt || newDoc.updatedAt,
      });
      // Limit history to 10 versions to avoid massive file growth
      if (currentDoc.versions.length > 10) {
        currentDoc.versions.pop();
      }
    }
    docs[existingIdx] = {
      ...currentDoc,
      ...newDoc,
      versions: currentDoc.versions || [],
      updatedAt: new Date().toISOString(),
    };
  } else {
    newDoc.createdAt = new Date().toISOString();
    newDoc.updatedAt = new Date().toISOString();
    newDoc.versions = [];
    docs.unshift(newDoc);
  }

  writeJSONFile(DOCUMENTS_FILE, docs);
  res.json({ status: "success", data: docs.find((d: any) => d.id === newDoc.id) });
});

app.post("/api/documents/:id/restore", (req, res) => {
  const { id } = req.params;
  const { versionId } = req.body;
  const docs = readJSONFile(DOCUMENTS_FILE, DEFAULT_DOCUMENTS);
  const docIdx = docs.findIndex((d: any) => d.id === id);

  if (docIdx === -1) {
    return res.status(404).json({ error: "Document not found" });
  }

  const document = docs[docIdx];
  const version = document.versions?.find((v: any) => v.id === versionId);

  if (!version) {
    return res.status(404).json({ error: "Version not found" });
  }

  // Swap current content into version list, and set old content as current
  const oldContent = document.content;
  document.content = version.content;
  document.updatedAt = new Date().toISOString();

  // Update this version's content to the content we just replaced
  version.content = oldContent;
  version.createdAt = new Date().toISOString();

  docs[docIdx] = document;
  writeJSONFile(DOCUMENTS_FILE, docs);
  res.json({ status: "success", data: document });
});

app.delete("/api/documents/:id", (req, res) => {
  const { id } = req.params;
  const docs = readJSONFile(DOCUMENTS_FILE, DEFAULT_DOCUMENTS);
  const filtered = docs.filter((d: any) => d.id !== id);
  writeJSONFile(DOCUMENTS_FILE, filtered);
  res.json({ status: "success" });
});

app.get("/api/calendar", (req, res) => {
  const events = readJSONFile(CALENDAR_FILE, DEFAULT_CALENDAR);
  res.json(events);
});

app.post("/api/calendar", (req, res) => {
  const event = req.body;
  const events = readJSONFile(CALENDAR_FILE, DEFAULT_CALENDAR);
  events.push(event);
  writeJSONFile(CALENDAR_FILE, events);
  res.json({ status: "success", data: event });
});

app.get("/api/prompts", (req, res) => {
  const prompts = readJSONFile(PROMPTS_FILE, DEFAULT_PROMPTS);
  res.json(prompts);
});

app.post("/api/prompts", (req, res) => {
  const newPrompt = req.body;
  const prompts = readJSONFile(PROMPTS_FILE, DEFAULT_PROMPTS);
  const existingIdx = prompts.findIndex((p: any) => p.id === newPrompt.id);
  if (existingIdx !== -1) {
    prompts[existingIdx] = newPrompt;
  } else {
    prompts.push(newPrompt);
  }
  writeJSONFile(PROMPTS_FILE, prompts);
  res.json({ status: "success", data: newPrompt });
});

app.post("/api/prompts/:id/favorite", (req, res) => {
  const { id } = req.params;
  const prompts = readJSONFile(PROMPTS_FILE, DEFAULT_PROMPTS);
  const idx = prompts.findIndex((p: any) => p.id === id);
  if (idx !== -1) {
    prompts[idx].isFavorite = !prompts[idx].isFavorite;
    writeJSONFile(PROMPTS_FILE, prompts);
    res.json({ status: "success", data: prompts[idx] });
  } else {
    res.status(404).json({ error: "Prompt not found" });
  }
});

// --- CORE AI SERVICES VIA GEMINI ---

// Helper function to call Gemini with robust error handling and mock fallbacks
async function queryGemini(prompt: string, systemInstruction: string): Promise<string> {
  const ai = getGeminiClient();
  if (ai) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });
      return response.text || "Xin lỗi, tôi không nhận được phản hồi từ AI.";
    } catch (error) {
      console.error("Gemini API request failed:", error);
      throw error;
    }
  } else {
    // If API KEY is missing or error occurred, we perform extremely high-quality simulation
    // simulating a rich, expert Vietnamese educational consultant.
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(getMockAIResponse(prompt, systemInstruction));
      }, 1500); // realistic network delay
    });
  }
}

// POST endpoint for free-form consultant / assistant chat
app.post("/api/gemini/consultant", async (req, res) => {
  const { messages, context, activeDocContent } = req.body;
  const profile = readJSONFile(PROFILE_FILE, DEFAULT_PROFILE);

  const systemInstruction = `Bạn là "Cố vấn AI" - một chuyên gia tư vấn giáo dục tiểu học Việt Nam giàu kinh nghiệm, lịch sự, chuyên nghiệp, thân thiện và giàu lòng trắc ẩn.
Vai trò của người dùng: ${profile.name}, chức vụ: ${profile.role === "leader" ? "Tổ trưởng chuyên môn" : "Giáo viên"}, phụ trách: ${profile.grade}, trường: ${profile.school}, năm học: ${profile.year}, bộ sách giảng dạy: ${profile.books}.
Bạn KHÔNG phải là chatbot chung chung. Bạn hiểu sâu sắc Chương trình GDPT 2018 của Việt Nam, phương pháp dạy học STEM, mô hình TPACK, và thông tư 27 về đánh giá học sinh tiểu học.
Hãy trả lời cô đọng, thực tiễn, định dạng rõ ràng (sử dụng Markdown, danh sách, bảng biểu, tiêu đề).
Không bao giờ bịa đặt văn bản pháp luật, thông tư. Nếu không biết chắc chắn, hãy chân thành xin lỗi và gợi ý cách kiểm tra lại văn bản chính thống từ Bộ GD&ĐT.
Hãy chú ý đến ngữ cảnh hiện tại của người dùng: ${context || "Trang chủ"}.
${activeDocContent ? `Tài liệu người dùng đang làm việc hiện tại: \n"""\n${activeDocContent}\n"""` : ""}`;

  // Assemble full prompt from chat history
  let fullPrompt = "Lịch sử trò chuyện:\n";
  messages.forEach((msg: any) => {
    fullPrompt += `${msg.sender === "user" ? "Người dùng" : "Cố vấn AI"}: ${msg.text}\n`;
  });
  fullPrompt += "\nHãy phản hồi tin nhắn cuối cùng của người dùng một cách tự nhiên và hữu ích nhất.";

  try {
    const text = await queryGemini(fullPrompt, systemInstruction);
    res.json({ text, isSimulated: !getGeminiClient() });
  } catch (error: any) {
    res.status(500).json({
      error: "Không thể kết nối với Gemini API.",
      details: error.message,
      isSimulated: true,
      text: getMockAIResponse(fullPrompt, systemInstruction),
    });
  }
});

// POST endpoint for bulk generating specific teaching materials (Lesson plan, exams, matrix, reports)
app.post("/api/gemini/generate", async (req, res) => {
  const { type, options } = req.body;
  const profile = readJSONFile(PROFILE_FILE, DEFAULT_PROFILE);

  const systemInstruction = `Bạn là Trợ lý Chuyên môn Giáo dục Tiểu học Việt Nam xuất sắc, am hiểu sâu sắc Chương trình GDPT 2018 và bộ sách '${profile.books}'.
Họ tên giáo viên: ${profile.name}, Trường: ${profile.school}, Năm học: ${profile.year}, Khối: ${profile.grade}.
Định dạng câu trả lời hoàn toàn bằng Markdown đẹp mắt, có tiêu đề, phân mục rõ ràng để giáo viên có thể sao chép hoặc lưu trữ ngay lập tức.`;

  let prompt = "";

  if (type === "lesson-plan") {
    const { lesson, subject, planType, duration } = options;
    prompt = `Hãy soạn một giáo án AI chi tiết cho môn học: ${subject || "Toán"} lớp ${profile.grade}.
Tên bài dạy: "${lesson}"
Bộ sách sử dụng: ${profile.books}
Loại giáo án: ${planType || "Giáo án ngày / Tiết học"}
Thời lượng dự kiến: ${duration || "35 phút (1 tiết)"}

Yêu cầu cấu trúc giáo án chuẩn 2018:
1. MỤC TIÊU (Về năng lực đặc thù, năng lực chung, phẩm chất).
2. THIẾT BỊ DẠY HỌC VÀ HỌC LIỆU (Của Giáo viên và Học sinh).
3. CÁC HOẠT ĐỘNG DẠY HỌC CHỦ YẾU (Rõ ràng 4 bước: Khởi động, Khám phá kiến thức mới, Luyện tập thực hành, Vận dụng nối tiếp). Mỗi hoạt động ghi rõ Mục tiêu hoạt động, Cách tiến hành của giáo viên và học sinh, và cách Đánh giá.
Hãy soạn thật chi tiết, hấp dẫn và sáng tạo, tích hợp phương pháp dạy học tích cực.`;
  } else if (type === "exam") {
    const { subject, examType, level, mcqCount, essayCount } = options;
    prompt = `Hãy biên soạn một ĐỀ KIỂM TRA ĐỊNH KỲ kèm MA TRẬN ĐỀ, ĐẶC TẢ ĐỀ và ĐÁP ÁN môn ${subject || "Toán"} lớp ${profile.grade}.
Bộ sách sử dụng: ${profile.books}
Loại đề kiểm tra: ${examType || "Cuối học kỳ 1"}
Mức độ phân hóa đề: ${level || "Cơ bản và Phân hóa nhẹ"}
Số câu trắc nghiệm khách quan: ${mcqCount || 6} câu (Mỗi câu có 4 đáp án A, B, C, D)
Số câu tự luận: ${essayCount || 3} câu.

Đảm bảo đầu ra bao gồm 4 phần riêng biệt được ngăn cách rõ ràng:
1. MA TRẬN ĐỀ KIỂM TRA (Sử dụng bảng Markdown biểu diễn các mức độ nhận thức: Nhận biết, Thông hiểu, Vận dụng, Vận dụng cao).
2. ĐẶC TẢ ĐỀ KIỂM TRA (Bảng Markdown nêu rõ nội dung kiến thức, đơn vị kiến thức và số câu hỏi tương ứng).
3. ĐỀ KIỂM TRA (Đề bài hoàn chỉnh dành cho học sinh, trình bày đẹp).
4. ĐÁP ÁN & HƯỚNG DẪN CHẤM CHI TIẾT (Rubric chi tiết).`;
  } else if (type === "comments") {
    const { subject, commentType, studentType, keyword } = options;
    prompt = `Hãy soạn 5 mẫu nhận xét học sinh tiểu học tinh tế, cá nhân hóa, mang tính động viên sâu sắc cho môn ${subject || "Toán"} lớp ${profile.grade}.
Loại nhận xét: ${commentType || "Thường xuyên trong vở / hàng tuần"}
Nhóm học sinh hướng tới: Học sinh ${studentType || "tiếp thu nhanh nhưng thiếu tự tin, ít phát biểu"}
Gợi ý bổ sung từ giáo viên: ${keyword || "khích lệ học sinh phát biểu, chú ý rèn chữ viết"}.

Các nhận xét phải chuẩn theo tinh thần Thông tư 27/2020/TT-BGDĐT:
- Tránh sáo rỗng, rập khuôn.
- Động viên tiến bộ nhỏ nhất của học sinh.
- Chỉ rõ phương hướng khắc phục khuyết điểm một cách nhẹ nhàng.
- Viết bằng văn phong sư phạm ấm áp, chuẩn mực của giáo viên tiểu học Việt Nam.`;
  } else if (type === "ppt") {
    const { lesson, subject, slideCount } = options;
    prompt = `Hãy thiết kế kịch bản chi tiết và dàn ý các slide (PowerPoint) giảng dạy cho bài học: "${lesson}" môn ${subject || "Toán"} lớp ${profile.grade}.
Bộ sách sử dụng: ${profile.books}
Số lượng slide đề xuất: ${slideCount || 10} slide.

Đối với mỗi slide, hãy chỉ rõ:
- TIÊU ĐỀ SLIDE
- BỐ CỤC NỘI DUNG hiển thị trên màn hình.
- GỢI Ý HÌNH MINH HỌA HOẶC BACKGROUND (phù hợp Canva hoặc PowerPoint, chỉ rõ từ khóa để tìm ảnh).
- HOẠT ĐỘNG của giáo viên và học sinh tương ứng.
- CÂU HỎI hoặc Trò chơi tương tác đi kèm trên slide đó.`;
  } else if (type === "professional") {
    const { 
      subType, 
      plType, plWeek, plGoals, plDocInfo, plTemplate,
      miSubject, miObjective, miContent, miTemplate, miDocInfo,
      reType, reSubject, reStrengths, reTemplate, reDocInfo,
      docType, topic, date
    } = options;
    
    const activeSubType = subType || docType || "plan";
    const isLeader = profile.role === "leader";

    if (activeSubType === "plan") {
      const finalPlType = plType || topic || "Kế hoạch giáo dục cá nhân năm học";
      prompt = `Hãy soạn lập một văn bản KẾ HOẠCH CÔNG TÁC CHUYÊN MÔN chi tiết cho Giáo viên Tiểu học Việt Nam.
- Loại kế hoạch: ${finalPlType}
- Học kỳ / Giai đoạn: ${plWeek || date || "Học kỳ I"}
- Đối tượng lớp: Lớp ${profile.grade}
- Bộ sách: ${profile.books}
- Giáo viên thực hiện: ${profile.name}
- Nhiệm vụ trọng tâm của giáo viên: ${plGoals || "Ứng dụng phương pháp dạy học tích cực, tổ chức 1 tiết chuyên đề"}
${plDocInfo ? `- Thông tin tài liệu tham khảo bổ sung: ${plDocInfo}` : ""}
${plTemplate ? `- CẤU TRÚC / ĐỀ MỤC KHUNG CẦN TUÂN THỦ (Từ File mẫu của giáo viên):
${plTemplate}` : ""}

Yêu cầu nội dung:
1. ${plTemplate ? "Bắt buộc tuân thủ và sắp xếp đúng các mục, các tiêu đề, đề mục quy định theo File mẫu được cung cấp ở trên." : "Đảm bảo đúng cấu trúc và văn phong hành chính sư phạm quy chuẩn tại trường học Việt Nam (bao gồm Quốc hiệu, Tiêu ngữ, Tên kế hoạch, Mục tiêu, Nội dung công việc chi tiết theo giai đoạn/tuần, Các biện pháp thực hiện, và Phần ký duyệt)."}
2. Thể hiện rõ các mục tiêu kế hoạch, nhiệm vụ cụ thể, biện pháp thực hiện từng giai đoạn, dự kiến kết quả đạt được.
3. Nếu có thông tin tài liệu tham khảo bổ sung, hãy lồng ghép các thông tin, văn bản hay chỉ đạo đó một cách chặt chẽ và chính xác vào nội dung để tạo lập tài liệu đúng đắn nhất.
4. Trình bày dưới dạng Markdown chuyên nghiệp, rõ ràng, dễ sao chép.`;
    } else if (activeSubType === "minutes") {
      prompt = `Hãy soạn lập một văn bản BIÊN BẢN HỌP TỔ CHUYÊN MÔN chi tiết cho Giáo viên Tiểu học Việt Nam.
Chức danh người viết biên bản: ${isLeader ? "Tổ trưởng chuyên môn" : "Giáo viên chủ nhiệm/Bộ môn"} Khối ${profile.grade}.
Chủ đề/Nội dung sinh hoạt chuyên đề: "${miObjective || topic || "Nghiên cứu bài dạy minh họa tiết sinh hoạt chuyên môn"}"
Môn học sinh hoạt: ${miSubject || "Tổng hợp"}
Diễn biến / Quyết nghị chính của buổi họp:
${miContent || "Thảo luận đổi mới phương pháp giảng dạy, thống nhất phân phối chương trình, chuẩn bị thiết bị dạy học trực quan"}

${miDocInfo ? `- THÔNG TIN VĂN BẢN / TÀI LIỆU KHÁC (Cần lồng ghép sát sườn vào nội dung biên bản):
${miDocInfo}` : ""}
${miTemplate ? `- CẤU TRÚC / ĐỀ MỤC KHUNG CẦN TUÂN THỦ (Từ File mẫu biên bản):
${miTemplate}` : ""}

Yêu cầu nội dung:
1. ${miTemplate ? "Bắt buộc nhận dạng, tuân thủ chính xác cấu trúc mẫu biên bản, sắp xếp đúng các mục, tiêu đề quy định theo File mẫu được cung cấp ở trên." : "Đảm bảo đúng cấu trúc biên bản họp và văn phong hành chính sư phạm quy chuẩn tại trường học Việt Nam (bao gồm Quốc hiệu, Tiêu ngữ, Tên biên bản, Thời gian, Địa điểm, Thành phần tham dự, Nội dung chi tiết các ý kiến thảo luận, Biểu quyết, Quyết nghị, và chữ ký các bên liên quan)."}
2. Thể hiện sinh động, chi tiết các diễn biến và quyết nghị chính đã cung cấp.
3. ${miDocInfo ? "Hãy lồng ghép các chỉ thị, văn bản của ngành hay tài liệu bổ sung được cung cấp ở trên một cách khéo léo, chính xác vào nội dung cuộc họp để làm căn cứ pháp lý và chuyên môn vững chắc." : "Bổ sung các căn cứ văn bản chuyên môn phù hợp."}
4. Trình bày dưới dạng Markdown chuyên nghiệp, rõ ràng, dễ sao chép.`;
    } else if (activeSubType === "lesson-plan") {
      const { lessonSubject, lessonTitle, lessonWord, lessonPpt, lessonIntegrated, lessonWordLinks, lessonPptLinks, lessonIntegratedLinks } = options;
      prompt = `Hãy soạn lập một văn bản GIÁO ÁN (Thiết kế bài dạy) chuyên môn chi tiết cho Giáo viên Tiểu học Việt Nam.
Chức danh người viết: Lớp ${profile.grade} - Bộ sách ${profile.books}.
Môn học: ${lessonSubject || "Toán"}
Tên bài học/Chủ đề: "${lessonTitle || "Thiết kế bài dạy"}"

Dưới đây là các phần tài liệu/giáo án gốc do giáo viên tải lên để lưu trữ lâu dài và làm căn cứ:
${lessonWord ? `- NỘI DUNG GIÁO ÁN WORD GỐC:
${lessonWord}` : "- Giáo án Word: Không cung cấp file Word cụ thể (Hãy tự động khởi tạo/soạn thảo chi tiết dựa trên tên bài học)."}
${lessonWordLinks && lessonWordLinks.length > 0 ? `- CÁC ĐƯỜNG LIÊN KẾT GIÁO ÁN WORD LƯU TRỮ:
${lessonWordLinks.map((l: string) => `  * ${l}`).join("\n")}` : ""}

${lessonPpt ? `- NỘI DUNG/KỊCH BẢN POWERPOINT STEM GỐC:
${lessonPpt}` : "- Giáo án PowerPoint STEM: Không cung cấp file PowerPoint cụ thể (Hãy tự động biên soạn kịch bản slide giảng dạy sinh động tích hợp giáo dục STEM)."}
${lessonPptLinks && lessonPptLinks.length > 0 ? `- CÁC ĐƯỜNG LIÊN KẾT GIÁO ÁN PPT/SLIDES:
${lessonPptLinks.map((l: string) => `  * ${l}`).join("\n")}` : ""}

${lessonIntegrated ? `- CÁC NỘI DUNG LỒNG GHÉP (Đạo đức, Kỹ năng sống, An toàn giao thông, Bảo vệ môi trường, nội dung địa phương...):
${lessonIntegrated}` : "- Các nội dung lồng ghép bổ sung: Không cung cấp cụ thể (Hãy tự động lồng ghép nội dung giáo dục phẩm chất đạo đức và kỹ năng sống phù hợp bài học)."}
${lessonIntegratedLinks && lessonIntegratedLinks.length > 0 ? `- CÁC ĐƯỜNG LIÊN KẾT TÀI LIỆU LỒNG GHÉP THAM KHẢO:
${lessonIntegratedLinks.map((l: string) => `  * ${l}`).join("\n")}` : ""}

Yêu cầu nội dung giáo án:
1. Tổng hợp, chuẩn hóa và tối ưu hóa các phần tài liệu trên thành một giáo án hoàn chỉnh, chuẩn sư phạm tiểu học Việt Nam để lưu trữ sử dụng lâu dài.
2. Cấu trúc giáo án bắt buộc thiết kế theo quy định Công văn 2345/BGDĐT bao gồm:
   - Mục tiêu bài học (Năng lực đặc thù môn học, năng lực chung học tập tự chủ/giao tiếp, phẩm chất đạo đức).
   - Thiết bị dạy học và học liệu (Chuẩn bị của Giáo viên và Học sinh).
   - Tiến trình dạy học chi tiết (Khởi động, Khám phá kiến thức mới, Luyện tập thực hành, Vận dụng sáng tạo). Đối với mỗi hoạt động dạy học, cần ghi rõ: Mục tiêu, Nội dung học tập, Sản phẩm dự kiến của HS, Tổ chức thực hiện (bước chuyển giao, thực hiện, báo cáo, đánh giá nhận xét).
3. Đan xen lồng ghép khéo léo "Các nội dung lồng ghép" (như đạo đức, kỹ năng sống, liên hệ địa phương...) và lồng ghép chỉ thị hiển thị/kịch bản tương tác trực quan "Powerpoint STEM" tương ứng qua các hoạt động.
4. Ở cuối giáo án, hãy trình bày một bảng "Danh sách liên kết học liệu lưu trữ" hiển thị đầy đủ các đường liên kết (Links) được cung cấp ở trên một cách trang nhã.
5. Trình bày dưới dạng Markdown chuyên nghiệp, cấu trúc bảng biểu hoặc phân mục ngăn nắp, rõ ràng, dễ sao chép và chỉnh sửa.`;
    } else {
      prompt = `Hãy soạn lập một văn bản BÁO CÁO CÔNG TÁC chuyên môn Tiểu học chi tiết cho Giáo viên Tiểu học Việt Nam.
Chức danh người viết: ${isLeader ? "Tổ trưởng chuyên môn" : "Giáo viên chủ nhiệm/Bộ môn"} Khối ${profile.grade}.
Bộ sách giảng dạy: ${profile.books}
Chủ đề/Nội dung chính: "${topic || reType || "Báo cáo sơ kết"}"
Chi tiết nội dung cung cấp:
- Loại báo cáo: ${reType || "Báo cáo sơ kết"}
- Môn học / Lĩnh vực tổng hợp: ${reSubject || "Toán"}
- Đánh giá ưu điểm học sinh nổi bật: ${reStrengths || "Học sinh tiến bộ tốt"}
Ngày tháng lập: ${date || "Tháng này"}.

${reDocInfo ? `- THÔNG TIN VĂN BẢN / SỐ LIỆU TÀI LIỆU KHÁC (Cần lồng ghép sát sườn vào báo cáo):
${reDocInfo}` : ""}
${reTemplate ? `- CẤU TRÚC / ĐỀ MỤC KHUNG CẦN TUÂN THỦ (Từ File mẫu báo cáo):
${reTemplate}` : ""}

Yêu cầu nội dung:
1. ${reTemplate ? "Bắt buộc nhận dạng, tuân thủ chính xác cấu trúc mẫu báo cáo, sắp xếp đúng các mục, tiêu đề quy định theo File mẫu báo cáo được cung cấp ở trên." : "Đảm bảo đúng cấu trúc báo cáo công tác và văn phong hành chính sư phạm quy chuẩn tại trường học Việt Nam (bao gồm Quốc hiệu, Tiêu ngữ, Tên báo cáo, Ưu điểm đạt được, Tồn tại hạn chế, Các đề xuất, giải pháp thực hiện thời gian tới, và Phần ký duyệt)."}
2. Thể hiện sinh động, chi tiết, logic các đánh giá ưu điểm học sinh, bổ sung các kiến nghị, chỉ tiêu số liệu cụ thể sát sườn với hoạt động dạy học thực tế.
3. ${reDocInfo ? "Hãy lồng ghép các chỉ thị chỉ đạo hoặc văn bản, số liệu bổ sung cung cấp ở trên một cách khéo léo, chính xác để làm báo cáo thuyết phục hơn." : "Kết hợp các thông số chất lượng dạy học phù hợp."}
4. Trình bày dưới dạng Markdown chuyên nghiệp, rõ ràng, dễ sao chép.`;
    }
  } else if (type === "knowledge-chat") {
    const { docTitle, docContent, query } = options;
    prompt = `Người dùng đang hỏi về tài liệu lưu trữ của họ có tên là "${docTitle}".
Nội dung tài liệu:
"""
${docContent}
"""

Câu hỏi của người dùng: "${query}"

Hãy trả lời chính xác dựa trên nội dung tài liệu trên. Nếu thông tin không có trong tài liệu, hãy chỉ rõ như vậy và hỗ trợ họ suy luận thêm từ kiến thức giáo dục tiểu học của bạn một cách lịch sự.`;
  }

  try {
    const content = await queryGemini(prompt, systemInstruction);
    res.json({ content, isSimulated: !getGeminiClient() });
  } catch (error: any) {
    res.status(500).json({
      error: "Không thể hoàn thành yêu cầu tạo tài liệu của AI.",
      details: error.message,
      isSimulated: true,
      content: getMockAIResponse(prompt, systemInstruction),
    });
  }
});

// Helper for high-quality mock AI responses when API key is missing
function getMockAIResponse(prompt: string, systemInstruction: string): string {
  const p = prompt.toLowerCase();
  
  if (p.includes("ki-lô-gam") || p.includes("kg") || (p.includes("toán") && p.includes("giáo án"))) {
    return `### GIÁO ÁN CHI TIẾT (BẢN MÔ PHỎNG CHI TIẾT PHÁT TRIỂN NĂNG LỰC)
**Môn:** Toán — Lớp 2
**Chủ đề:** Đo lường — Bài 15: Ki-lô-gam (Tiết 1)
**Bộ sách:** Kết nối tri thức với cuộc sống

---

#### I. MỤC TIÊU BÀI HỌC
1. **Năng lực đặc thù (Toán học):**
   - **Năng lực tư duy và lập luận toán học:** Học sinh bước đầu làm quen và cảm nhận về sức nặng/khối lượng của vật qua so sánh trực quan và ước lượng thực tế.
   - **Năng lực công cụ toán học:** Làm quen với đơn vị **ki-lô-gam (kg)**, biết đọc và viết số đo khối lượng kèm đơn vị kg. Thực hành cân đĩa và cân đồng hồ cơ bản.
2. **Năng lực chung:**
   - **Tự chủ và tự học:** HS chủ động chuẩn bị học liệu, tham gia trải nghiệm cầm, nắm các vật phẩm có khối lượng khác nhau tại lớp học.
   - **Giao tiếp và hợp tác:** HS làm việc nhóm nhỏ để thực hành đo cân nặng của đồ dùng học tập.
3. **Phẩm chất:**
   - **Nhân ái:** Biết giúp đỡ bạn bè trong các hoạt động đo lường nhóm.
   - **Chăm chỉ:** Có ý thức tự giác rèn luyện kỹ năng thực hành toán học.

#### II. THIẾT BỊ VÀ HỌC LIỆU
- **Giáo viên:** 
  - Một chiếc cân đĩa truyền thống, quả cân 1kg, 2kg.
  - Một chiếc cân đồng hồ thông dụng.
  - Các túi đồ vật có dán sẵn khối lượng (gói muối 1kg, hộp sữa bột 1kg, chai nước lớn).
- **Học sinh:** 
  - Sách giáo khoa Toán 2, bảng con, phấn viết.
  - Đồ dùng học tập cá nhân (hộp bút, cặp sách, quyển vở).

#### III. TIẾN TRÌNH DẠY HỌC

| Thời lượng | Hoạt động của Giáo viên | Hoạt động của Học sinh | Phương pháp Đánh giá |
| :--- | :--- | :--- | :--- |
| **5 phút** | **1. Khởi động (Trò chơi "Tay ai nhạy bén"):**<br>Yêu cầu 2 HS lên bảng nhắm mắt và cầm thử hai đồ vật bất kỳ (ví dụ: hộp phấn và quyển từ điển), ước lượng vật nào nặng hơn.<br>Dẫn dắt: "Để biết chính xác vật nặng bao nhiêu, người ta dùng đơn vị đo khối lượng. Hôm nay chúng ta làm quen với đơn vị ki-lô-gam." | HS trải nghiệm trực tiếp, cả lớp cổ vũ và nhận xét nhanh.<br>Ghi tiêu đề bài học vào vở sạch. | Đánh giá qua thái độ tham gia tích cực, phản hồi bằng cử chỉ và lời nói của học sinh. |
| **12 phút** | **2. Khám phá (Hình thành kiến thức):**<br>- Giới thiệu Cân đĩa: Chỉ cho HS đĩa cân bên trái, bên phải, và kim thăng bằng.<br>- Giới thiệu quả cân 1kg và đơn vị **Ki-lô-gam (viết tắt là kg)**.<br>- Hướng dẫn HS cách đọc số đo khối lượng trên cân đồng hồ. | - HS quan sát mẫu của GV trực quan.<br>- Đồng thanh đọc to: "Ki-lô-gam — kg".<br>- Thực hành tập viết kí tự "kg" vào bảng con 3 lần. | Đánh giá thông qua nét chữ viết của học sinh trên bảng con và kỹ năng đọc đồng thanh. |
| **13 phút** | **3. Luyện tập thực hành (Hoạt động nhóm):**<br>- Giao việc: Mỗi nhóm 4 học sinh sử dụng cân bàn đồng hồ mini để đo trọng lượng của cặp sách, hộp bút nhóm mình.<br>- Hỗ trợ các nhóm đọc đúng vạch chỉ số kg trên cân bàn. | - Nhóm trưởng phân công cân vật phẩm.<br>- Thư ký ghi chép số liệu vào bảng phụ: "Hộp bút nặng: ... kg, Cặp sách nặng: ... kg". | GV đi vòng quanh lớp, kiểm tra kỹ năng đặt vật cân thăng bằng và cách đọc vạch chia của HS. |
| **5 phút** | **4. Vận dụng nối tiếp:**<br>- Trò chơi "Siêu thị thông minh": GV giơ các hộp hàng, yêu cầu HS nhanh trí chọn hộp nặng đúng 1kg.<br>- Dặn dò HS về nhà cùng bố mẹ cân thử gói gạo hoặc chai dầu ăn để chuẩn bị cho tiết học sau. | HS hào hứng đưa tay chọn đáp án nhiễu.<br>- Ghi nhớ lời dặn dò của GV về thực tế cuộc sống. | Đánh giá mức độ khắc sâu kiến thức sau bài giảng đo lường thực tế. |

---
*Ghi chú chuyên môn: Giáo án này được lập theo chuẩn quy định Thông tư 27 và mô hình phát triển phẩm chất tích hợp STEM nhẹ nhàng.*`;
  }

  if (p.includes("đề kiểm tra") || p.includes("exam") || p.includes("đề thi")) {
    return `### ĐỀ KIỂM TRA CHẤT LƯỢNG GIỮA HỌC KỲ I - LỚP 2
**Môn:** Toán (Thời gian: 40 phút)
**Bộ sách:** Kết nối tri thức với cuộc sống

---

#### PHẦN I. MA TRẬN ĐỀ KIỂM TRA

| Mạch kiến thức | Mức độ 1 (Nhận biết) | Mức độ 2 (Thông hiểu) | Mức độ 3 (Vận dụng) | Tổng số câu | Điểm số |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Số và phép tính** | C1, C2 (1.0đ) | C3 (1.0đ) | C7 (Tự luận - 2.0đ) | 4 câu | **4.0đ** |
| **Hình học & Đo lường** | C4 (1.0đ) | C5 (1.0đ) | C8 (Tự luận - 2.0đ) | 4 câu | **4.0đ** |
| **Giải toán có lời văn**| C6 (1.0đ) | - | C9 (Tự luận - 1.0đ) | 2 câu | **2.0đ** |
| **Tổng số câu** | **4 câu** | **2 câu** | **3 câu** | **9 câu** | **10.0đ** |

---

#### PHẦN II. ĐỀ BÀI DÀNH CHO HỌC SINH

**A. TRẮC NGHIỆM KHÁCH QUAN (6,0 điểm) - Hãy khoanh tròn vào chữ cái đặt trước câu trả lời đúng:**

**Câu 1:** Số liền sau của số 49 là:
- A. 48
- B. 50
- C. 40
- D. 51

**Câu 2:** Kết quả của phép tính $25 + 14$ là:
- A. 39
- B. 29
- C. 38
- D. 49

**Câu 3:** Trong phép tính $54 - 12 = 42$, số 54 được gọi là:
- A. Số trừ
- B. Số bị trừ
- C. Hiệu
- D. Tổng

**Câu 4:** Điền đơn vị đo khối lượng thích hợp vào chỗ trống: "Mẹ mua một gói bột mì nặng 1...."
- A. dm
- B. kg
- C. cm
- D. l (lít)

**Câu 5:** Hình vẽ bên dưới có bao nhiêu hình tứ giác?
*(Mô tả: Hình chữ nhật lớn được chia làm hai hình vuông nhỏ bằng nhau)*
- A. 1
- B. 2
- C. 3
- D. 4

**Câu 6:** Bình có 15 quyển vở. Bình tặng cho Minh 5 quyển. Hỏi Bình còn lại bao nhiêu quyển vở?
- A. 10 quyển
- B. 20 quyển
- C. 11 quyển
- D. 9 quyển

**B. TỰ LUẬN (4,0 điểm)**

**Câu 7 (2,0 điểm) - Đặt tính rồi tính:**
- a) $34 + 27$
- b) $82 - 45$

**Câu 8 (1,0 điểm):** Bạn Lan nặng 28kg, bạn Hoa nặng hơn bạn Lan 4kg. Hỏi bạn Hoa nặng bao nhiêu ki-lô-gam?

**Câu 9 (1,0 điểm):** Điền số thích hợp vào chỗ chấm:
$15 + 18 < .... - 5 < 12 + 23$

---

#### PHẦN III. ĐÁP ÁN VÀ BIỂU ĐIỂM CHẤM ĐỀ KIỂM TRA

1. **Phần Trắc nghiệm (6,0 điểm):** Mỗi câu đúng được 1,0 điểm.
   - Câu 1: **B**
   - Câu 2: **A**
   - Câu 3: **B**
   - Câu 4: **B**
   - Câu 5: **C**
   - Câu 6: **A**

2. **Phần Tự luận (4,0 điểm):**
   - **Câu 7 (2.0 điểm):** Đặt tính thẳng hàng và tính toán chính xác.
     - a) $34 + 27 = 61$ (1.0 điểm)
     - b) $82 - 45 = 37$ (1.0 điểm)
   - **Câu 8 (1.0 điểm):**
     - Bài giải:
       Bạn Hoa nặng số ki-lô-gam là: (0.25đ)
       $28 + 4 = 32$ (kg) (0.5đ)
       Đáp số: 32 kg (0.25đ)
   - **Câu 9 (1.0 điểm):**
     - Học sinh biến đổi: $33 < .... - 5 < 35$.
     - Suy ra số ở giữa là 34.
     - Do đó $.... - 5 = 34 \Rightarrow .... = 39$. Điền số thích hợp là **39**.`;
  }

  if (p.includes("nhận xét") || p.includes("comment") || p.includes("học sinh")) {
    return `### MẪU NHẬN XÉT HỌC SINH TIỂU HỌC TINH TẾ & ĐỘNG VIÊN
*Phù hợp chuẩn đánh giá Thông tư 27/2020/TT-BGDĐT lớp 2*

---

#### 1. Nhóm học sinh có năng khiếu, học tốt nhưng rụt rè, ít phát biểu:
> **Mẫu 1:** "Em có tư duy toán học rất nhanh nhạy, bài làm luôn đạt điểm cao, chữ viết rõ ràng, sạch đẹp. Thầy cô rất mong muốn em sẽ tự tin hơn nữa, tích cực dơ tay phát biểu ý kiến để các bạn học tập sự chủ động của em nhé!"
> 
> **Mẫu 2:** "Em tiếp thu bài giảng môn Tiếng Việt xuất sắc, diễn đạt câu văn gãy gọn và giàu cảm xúc. Hãy cố gắng nói to, tự tin dõng dạc chia sẻ bài viết tuyệt vời của mình trước cả lớp trong những buổi học tiếp theo em nhé!"

#### 2. Nhóm học sinh tiếp thu chậm hơn, cần giáo viên hỗ trợ kèm cặp:
> **Mẫu 3:** "Em có nhiều tiến bộ vượt bậc so với tuần trước, biết làm tính cộng trừ có nhớ rất tốt. Hãy kiên trì luyện tập thêm bài tập về nhà và tự tin hỏi thầy cô hoặc các bạn xung quanh khi gặp bài khó nhé. Thầy cô tin em sẽ làm được!"
> 
> **Mẫu 4:** "Chữ viết của em trong tuần này đã tròn trịa và thẳng hàng hơn rất nhiều. Dù tính toán còn nhầm lẫn đôi chút nhưng thầy rất khen ngợi sự tập trung lắng nghe bài của em. Cố lên học trò ngoan!"

#### 3. Nhóm học sinh năng nổ, hăng hái nhưng đôi khi chưa cẩn thận:
> **Mẫu 5:** "Em là một học sinh cực kỳ thông minh, năng nổ và là cánh tay đắc lực của thầy cô trong các hoạt động đội nhóm. Nếu em chú ý đọc kỹ yêu cầu đề bài hơn trước khi đặt bút làm toán, kết quả của em sẽ vô cùng hoàn mỹ!"`;
  }

  return `### PHẢN HỒI CHUYÊN MÔN TỪ CỐ VẤN AI
Chào thầy/cô, tôi là **Cố vấn chuyên môn AI**. 

Tôi đã phân tích yêu cầu của thầy/cô dựa trên **Chương trình giáo dục phổ thông 2018** và bộ sách **Kết nối tri thức với cuộc sống**. Dưới đây là các đề xuất định hướng chi tiết cho công việc chuyên môn của thầy/cô:

1. **Về mặt phương pháp:** Cần chú ý tích hợp các hoạt động dạy học thực tế (TPACK, trải nghiệm thực tế) để học sinh tiểu học dễ tiếp thu kiến thức một cách trực quan, sinh động nhất.
2. **Về mặt kỹ năng:** Giảm thiểu tối đa việc ghi nhớ máy móc, gia tăng tính tương tác thông qua các trò chơi học tập tập thể, thảo luận nhóm nhỏ.
3. **Mẫu biên soạn đề xuất:** 
   - Tổ chức các câu hỏi kiểm tra năng lực có tính gợi mở.
   - Biên soạn phiếu học tập kết hợp vẽ tranh, tô màu để tăng khả năng tư duy sáng tạo của trẻ nhỏ.

*Thầy cô có muốn tôi biên soạn trực tiếp một bộ học liệu cụ thể nào ngay bây giờ không? Hãy nhấn nút lựa chọn nhanh bên dưới hoặc nhắn tin chi tiết cho tôi.*`;
}

// Vite and static file routing setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development Mode with Vite Middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite Development server middleware integrated.");
  } else {
    // Production Mode serving compiled static files from dist/
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving production static assets from dist/.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Open in browser: http://localhost:${PORT}`);
  });
}

startServer();
