/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = "teacher" | "leader" | "viewer" | "admin";

export interface UserProfile {
  name: string;
  school: string;
  grade: string; // e.g., "Khối 2", "Khối 1"
  role: UserRole;
  year: string; // e.g., "2025-2026"
  books: string; // e.g., "Kết nối tri thức với cuộc sống"
  email?: string;
  avatarUrl?: string;
}

export type DocType =
  | "lesson-plan" // Giáo án
  | "exam"        // Đề kiểm tra
  | "comments"    // Nhận xét học sinh
  | "ppt"         // PowerPoint outline
  | "plan"        // Kế hoạch chuyên môn
  | "minutes"     // Biên bản họp
  | "report"      // Báo cáo chuyên môn
  | "knowledge";  // Tài liệu lưu trữ (Trung tâm tri thức)

export interface DocumentVersion {
  id: string;
  title: string;
  content: string;
  createdAt: string;
}

export interface Document {
  id: string;
  title: string;
  type: DocType;
  content: string;
  grade: string;
  book: string;
  subject: string;
  createdAt: string;
  updatedAt: string;
  versions: DocumentVersion[];
  isFavorite?: boolean;
  isArchived?: boolean;
  fileSize?: string;
  fileType?: string; // for uploaded knowledge files, e.g. "docx", "pdf"
}

export interface Prompt {
  id: string;
  title: string;
  category: "lesson" | "exam" | "comments" | "professional" | "canva" | "general";
  content: string;
  description: string;
  isFavorite?: boolean;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time?: string;
  type: "class" | "meeting" | "event" | "deadline" | string;
  description?: string;
}

export interface ChatMessage {
  id: string;
  sender: "user" | "ai";
  text: string;
  timestamp: string;
  suggestedActions?: string[];
  docIdContext?: string; // Optional reference to the document the chat is associated with
}

export interface AISuggestion {
  id: string;
  title: string;
  description: string;
  actionText: string;
  actionQuery: string;
}
