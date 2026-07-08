/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { UserProfile, Document, Prompt, CalendarEvent, ChatMessage } from "../types";
import { db, auth } from "./firebase";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  getDocFromServer
} from "firebase/firestore";

// Validate Connection to Firestore on startup
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration.");
    }
  }
}
testConnection();

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Default Data Definitions
const DEFAULT_PROFILE: UserProfile = {
  name: "Nguyễn Văn An",
  school: "Trường Tiểu học Nguyễn Huệ",
  grade: "Khối 2",
  role: "teacher",
  year: "2025-2026",
  books: "Kết nối tri thức với cuộc sống",
  email: "mynhienbobeo@gmail.com",
  avatarUrl: "",
};

const DEFAULT_PROMPTS: Prompt[] = [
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

const DEFAULT_CALENDAR: CalendarEvent[] = [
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

const DEFAULT_DOCUMENTS: Document[] = [
  {
    id: "d1",
    title: "Giáo án mẫu: Toán Lớp 2 - Bài 15: Ki-lô-gam (Tiết 1)",
    type: "lesson-plan",
    content: `### GIÁO ÁN TOÁN LỚP 2\n**Chủ đề:** Đo lường\n**Bài 15:** Ki-lô-gam (Tiết 1)\n**Bộ sách:** Kết nối tri thức với cuộc sống\n\n---\n\n#### I. MỤC TIÊU:\n1. **Kiến thức, kĩ năng:**\n   - Học sinh bước đầu nhận biết về đơn vị khối lượng: ki-lô-gam (kg).\n   - Biết đọc, viết số đo khối lượng kèm đơn vị kg.\n   - Biết sử dụng cân đĩa, cân đồng hồ để xác định khối lượng một số đồ vật quen thuộc.\n2. **Năng lực chung:**\n   - Năng lực giao tiếp toán học (phát biểu ý kiến, trao đổi thảo luận nhóm).\n   - Năng lực giải quyết vấn đề toán học thông qua các trò chơi thực tế.\n3. **Phẩm chất:**\n   - Chăm chỉ học tập, hứng thú tham gia các trò chơi tập thể.\n\n#### II. CHUẨN BỊ:\n- Giáo viên: Cân đĩa, một số đồ vật nặng 1kg (gói đường, hộp sữa), một vài quả cân.\n- Học sinh: SGK, bảng con.\n\n#### III. CÁC HOẠT ĐỘNG DẠY HỌC CHỦ YẾU:\n1. **Hoạt động khởi động (5 phút): Trò chơi \"Cái gì nặng hơn?\"\n   - GV giơ 1 quyển sách Toán và 1 chiếc bút chì, yêu cầu HS phán đoán vật nào nặng hơn.\n   - HS nêu ý kiến nhanh. GV dẫn dắt vào bài mới về khối lượng.\n2. **Hoạt động Khám phá (15 phút):**\n   - GV giới thiệu chiếc cân đĩa và khái niệm nặng hơn, nhẹ hơn, bằng nhau.\n   - GV giới thiệu đơn vị ki-lô-gam (viết tắt là kg).\n   - GV thực hành đặt quả cân 1kg lên đĩa cân, cho học sinh đọc.\n3. **Hoạt động Luyện tập, thực hành (15 phút):**\n   - Thực hành đọc số đo trên một số hình vẽ cân đồng hồ trong SGK.\n   - Học sinh viết kí hiệu \"kg\" vào bảng con.\n4. **Hoạt động vận dụng, củng cố (5 phút):**\n   - Trò chơi \"Ai nhanh mắt\": GV đặt các đồ vật lên cân, HS đọc nhanh số đo khối lượng.\n   - Dặn dò HS về nhà quan sát các vật dụng cân nặng tại nhà (gói gạo, bao đường...).`,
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
    content: `### ĐỀ KIỂM TRA GIỮA HỌC KỲ I - MÔN TIẾNG VIỆT LỚP 2\n**Thời gian làm bài:** 40 phút\n**Bộ sách:** Kết nối tri thức với cuộc sống\n\n---\n\n#### PHẦN I. ĐỌC THẦM VÀ LÀM BÀI TẬP (4,0 điểm)\nĐọc thầm bài khóa \"Người thầy đầu tiên\" trong sách giáo khoa và chọn đáp án đúng:\n\n1. **Từ nào sau đây chỉ đức tính quý báu của thầy cô giáo?**\n    - A. Nghiêm khắc\n    - B. Bao dung, tận tụy\n    - C. Nhanh nhẹn\n    - D. Kiên nhẫn\n\n2. **Dấu câu nào dùng để kết thúc câu kể?**\n    - A. Dấu chấm hỏi (?)\n    - B. Dấu chấm (.)\n    - C. Dấu phẩy (,)\n    - D. Dấu chấm than (!)\n\n#### PHẦN II. VIẾT (6,0 điểm)\n1. **Chính tả Nghe - viết (2,0 điểm):**\n    - Giáo viên đọc bài \"Trường tiểu học mến yêu\" (đoạn từ đầu đến học tập vui vẻ) cho học sinh viết.\n2. **Tập làm văn (4,0 điểm):**\n    - Em hãy viết từ 3 đến 5 câu kể về một người bạn thân thiết nhất của em ở trường lớp.\n\n---\n\n### ĐÁP ÁN & THANG ĐIỂM\n- Phần Đọc thầm: Câu 1 chọn B (2đ), Câu 2 chọn B (2đ).\n- Phần Viết: Chấm theo tiêu chuẩn chữ viết, độ chính xác chính tả và cấu trúc câu tập làm văn sinh động, đủ số câu quy định.`,
    grade: "Khối 2",
    book: "Kết nối tri thức với cuộc sống",
    subject: "Tiếng Việt",
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
    versions: [],
    isFavorite: false,
  },
];

// Profile functions
export async function fetchProfile(): Promise<UserProfile> {
  const path = "profiles/teacher_profile";
  try {
    const docRef = doc(db, "profiles", "teacher_profile");
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data() as UserProfile;
    }
    
    // Save default profile to Firestore to initialize it
    await setDoc(docRef, DEFAULT_PROFILE);
    localStorage.setItem("ai_teacher_profile", JSON.stringify(DEFAULT_PROFILE));
    return DEFAULT_PROFILE;
  } catch (error) {
    console.warn("Firestore fetchProfile fell back to local storage (Rules may be missing or DB offline). To enable persistent sync, please configure your Firestore rules. Error Details:", error);
    const local = localStorage.getItem("ai_teacher_profile");
    if (local) return JSON.parse(local);
    return DEFAULT_PROFILE;
  }
}

export async function saveProfile(profile: UserProfile): Promise<UserProfile> {
  const path = "profiles/teacher_profile";
  localStorage.setItem("ai_teacher_profile", JSON.stringify(profile));
  try {
    const docRef = doc(db, "profiles", "teacher_profile");
    await setDoc(docRef, profile, { merge: true });
    return profile;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    return profile;
  }
}

// Documents functions
export async function fetchDocuments(): Promise<Document[]> {
  const path = "documents";
  try {
    const colRef = collection(db, "documents");
    const snapshot = await getDocs(colRef);
    if (!snapshot.empty) {
      const list: Document[] = [];
      snapshot.forEach((d) => {
        list.push(d.data() as Document);
      });
      // Sort by updatedAt desc
      list.sort((a, b) => new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime());
      return list;
    }
    
    // Seed Firestore with DEFAULT_DOCUMENTS if database is empty
    for (const d of DEFAULT_DOCUMENTS) {
      await setDoc(doc(db, "documents", d.id), d);
    }
    localStorage.setItem("ai_teacher_docs", JSON.stringify(DEFAULT_DOCUMENTS));
    return DEFAULT_DOCUMENTS;
  } catch (error) {
    console.warn("Firestore fetchDocuments fell back to local storage (Rules may be missing or DB offline). To enable persistent sync, please configure your Firestore rules. Error Details:", error);
    const local = localStorage.getItem("ai_teacher_docs");
    if (local) return JSON.parse(local);
    return [];
  }
}

export async function saveDocument(document: Document, isAutoSaveOnly: boolean = false): Promise<Document> {
  const path = `documents/${document.id}`;
  
  // Create deep copy to edit local versions safely
  const docToSave = { ...document };
  
  try {
    const docRef = doc(db, "documents", docToSave.id);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      const currentDoc = docSnap.data() as Document;
      if (currentDoc.content !== docToSave.content && !isAutoSaveOnly) {
        if (!docToSave.versions) docToSave.versions = [];
        docToSave.versions = [...docToSave.versions];
        docToSave.versions.unshift({
          id: "v_" + Date.now(),
          title: currentDoc.title,
          content: currentDoc.content,
          createdAt: currentDoc.updatedAt || new Date().toISOString(),
        });
        if (docToSave.versions.length > 10) docToSave.versions.pop();
      }
      docToSave.updatedAt = new Date().toISOString();
    } else {
      docToSave.createdAt = new Date().toISOString();
      docToSave.updatedAt = new Date().toISOString();
      docToSave.versions = [];
    }
    
    await setDoc(docRef, docToSave, { merge: true });
    
    // Sync local storage
    const docs = await fetchDocuments();
    const existingIdx = docs.findIndex((d) => d.id === docToSave.id);
    if (existingIdx !== -1) {
      docs[existingIdx] = docToSave;
    } else {
      docs.unshift(docToSave);
    }
    localStorage.setItem("ai_teacher_docs", JSON.stringify(docs));
    
    return docToSave;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    return docToSave;
  }
}

export async function restoreDocVersion(id: string, versionId: string): Promise<Document> {
  const path = `documents/${id}`;
  try {
    const docRef = doc(db, "documents", id);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) {
      throw new Error("Document not found");
    }
    
    const document = docSnap.data() as Document;
    const versions = document.versions || [];
    const versionIdx = versions.findIndex((v) => v.id === versionId);
    
    if (versionIdx === -1) {
      throw new Error("Version not found");
    }
    
    const version = versions[versionIdx];
    const oldContent = document.content;
    
    // Swap contents
    document.content = version.content;
    document.updatedAt = new Date().toISOString();
    version.content = oldContent;
    version.createdAt = new Date().toISOString();
    
    await setDoc(docRef, document, { merge: true });
    
    // Sync local storage
    const docs = await fetchDocuments();
    const idx = docs.findIndex((d) => d.id === id);
    if (idx !== -1) {
      docs[idx] = document;
      localStorage.setItem("ai_teacher_docs", JSON.stringify(docs));
    }
    
    return document;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    return {} as Document;
  }
}

export async function deleteDocument(id: string): Promise<void> {
  const path = `documents/${id}`;
  try {
    const docRef = doc(db, "documents", id);
    await deleteDoc(docRef);
    
    // Sync local storage
    const docs = await fetchDocuments();
    const filtered = docs.filter((d) => d.id !== id);
    localStorage.setItem("ai_teacher_docs", JSON.stringify(filtered));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Prompts functions
export async function fetchPrompts(): Promise<Prompt[]> {
  const path = "prompts";
  try {
    const colRef = collection(db, "prompts");
    const snapshot = await getDocs(colRef);
    if (!snapshot.empty) {
      const list: Prompt[] = [];
      snapshot.forEach((d) => {
        list.push(d.data() as Prompt);
      });
      return list;
    }
    
    // Seed Firestore with DEFAULT_PROMPTS if database is empty
    for (const p of DEFAULT_PROMPTS) {
      await setDoc(doc(db, "prompts", p.id), p);
    }
    localStorage.setItem("ai_teacher_prompts", JSON.stringify(DEFAULT_PROMPTS));
    return DEFAULT_PROMPTS;
  } catch (error) {
    console.warn("Firestore fetchPrompts fell back to local storage (Rules may be missing or DB offline). To enable persistent sync, please configure your Firestore rules. Error Details:", error);
    const local = localStorage.getItem("ai_teacher_prompts");
    if (local) return JSON.parse(local);
    return [];
  }
}

export async function togglePromptFavorite(id: string): Promise<Prompt> {
  const path = `prompts/${id}`;
  try {
    const docRef = doc(db, "prompts", id);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) {
      throw new Error("Prompt not found");
    }
    const prompt = docSnap.data() as Prompt;
    prompt.isFavorite = !prompt.isFavorite;
    
    await setDoc(docRef, prompt, { merge: true });
    
    // Sync local storage
    const prompts = await fetchPrompts();
    const idx = prompts.findIndex((p) => p.id === id);
    if (idx !== -1) {
      prompts[idx] = prompt;
      localStorage.setItem("ai_teacher_prompts", JSON.stringify(prompts));
    }
    return prompt;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    return {} as Prompt;
  }
}

// Calendar functions
export async function fetchCalendarEvents(): Promise<CalendarEvent[]> {
  const path = "calendar";
  try {
    const colRef = collection(db, "calendar");
    const snapshot = await getDocs(colRef);
    if (!snapshot.empty) {
      const list: CalendarEvent[] = [];
      snapshot.forEach((d) => {
        list.push(d.data() as CalendarEvent);
      });
      return list;
    }
    
    // Seed Firestore with DEFAULT_CALENDAR if database is empty
    for (const c of DEFAULT_CALENDAR) {
      await setDoc(doc(db, "calendar", c.id), c);
    }
    localStorage.setItem("ai_teacher_calendar", JSON.stringify(DEFAULT_CALENDAR));
    return DEFAULT_CALENDAR;
  } catch (error) {
    console.warn("Firestore fetchCalendarEvents fell back to local storage (Rules may be missing or DB offline). To enable persistent sync, please configure your Firestore rules. Error Details:", error);
    const local = localStorage.getItem("ai_teacher_calendar");
    if (local) return JSON.parse(local);
    return [];
  }
}

export async function addCalendarEvent(event: CalendarEvent): Promise<CalendarEvent> {
  const path = `calendar/${event.id}`;
  try {
    const docRef = doc(db, "calendar", event.id);
    await setDoc(docRef, event);
    
    // Sync local storage
    const events = await fetchCalendarEvents();
    events.push(event);
    localStorage.setItem("ai_teacher_calendar", JSON.stringify(events));
    return event;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    return event;
  }
}

export async function fetchServerStatus() {
  try {
    const res = await fetch("/api/status");
    if (!res.ok) throw new Error("Server not responding");
    return await res.json();
  } catch (err) {
    console.error("Failed to fetch server status:", err);
    return { hasApiKey: false, mode: "Simulated AI Mode" };
  }
}

// AI Service API Wrappers
export async function chatWithAI(
  messages: ChatMessage[],
  context: string,
  activeDocContent?: string
): Promise<{ text: string; isSimulated: boolean }> {
  const res = await fetch("/api/gemini/consultant", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages, context, activeDocContent }),
  });
  if (!res.ok) {
    throw new Error("Failed to reach AI Assistant server");
  }
  return await res.json();
}

export async function generateMaterial(
  type: "lesson-plan" | "exam" | "comments" | "ppt" | "professional" | "knowledge-chat",
  options: any
): Promise<{ content: string; isSimulated: boolean }> {
  const res = await fetch("/api/gemini/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type, options }),
  });
  if (!res.ok) {
    throw new Error("Failed to generate content with AI");
  }
  return await res.json();
}
