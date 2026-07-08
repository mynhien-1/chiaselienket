import React, { useState, useEffect } from "react";
import { 
  Users, UserPlus, GraduationCap, Search, Award, Trash2, Edit2, Save, X, Plus, 
  Minus, Heart, Sparkles, Star, RefreshCw, Grid, Crown, Check, ChevronRight, Shuffle,
  Gamepad2, ExternalLink, UserCheck, LayoutGrid, Trophy
} from "lucide-react";
import { UserProfile } from "../types";

interface Student {
  id: string;
  name: string;
  gender: "Nam" | "Nữ";
  birthday: string;
  parentPhone: string;
  notes: string;
  stars: number;
  groupNum: number; // Team/Tổ 1, 2, 3, 4
  difficultCircumstance?: "Nghèo" | "Cận nghèo" | "Mồ côi" | "Không";
}

interface HonoredStudent {
  id: string;
  studentId?: string;
  name: string;
  reason: string;
  category: string;
  date: string;
}

interface AttendanceState {
  status: "present" | "excused" | "unexcused";
  date: string;
}

// Synthetic sound generators for Classroom Wheel of Fortune
let audioCtx: AudioContext | null = null;

function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

function playTickSound() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = "sine";
    osc.frequency.setValueAtTime(800, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.05);
    
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.05);
  } catch (e) {
    console.error("Audio error:", e);
  }
}

function playCelebrationSound() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const playNote = (freq: number, startDelay: number, duration: number, volume = 0.08) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = "triangle"; // triangle sounds warmer, like a toy synth
      osc.frequency.setValueAtTime(freq, ctx.currentTime + startDelay);
      
      gain.gain.setValueAtTime(0, ctx.currentTime + startDelay);
      gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + startDelay + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startDelay + duration);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start(ctx.currentTime + startDelay);
      osc.stop(ctx.currentTime + startDelay + duration);
    };

    // Play a delightful, rapid happy major chord arpeggio
    // Notes: C5 (523.25), E5 (659.25), G5 (783.99), C6 (1046.50)
    playNote(523.25, 0.0, 0.35, 0.06);
    playNote(659.25, 0.08, 0.35, 0.06);
    playNote(783.99, 0.16, 0.35, 0.06);
    playNote(1046.50, 0.24, 0.7, 0.1);
    
    // Play dual high sparkle chime tones
    const playChime = (freq: number, startDelay: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, ctx.currentTime + startDelay);
      gain.gain.setValueAtTime(0.02, ctx.currentTime + startDelay);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startDelay + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + startDelay);
      osc.stop(ctx.currentTime + startDelay + 0.25);
    };
    
    playChime(1567.98, 0.3); // G6 sparkle
    playChime(2093.00, 0.38); // C7 sparkle
  } catch (e) {
    console.error("Audio error:", e);
  }
}

export default function ClassroomManagement({ profile }: { profile: UserProfile }) {
  const [activeTab, setActiveTab] = useState<"students" | "attendance" | "seating" | "wheel" | "emulation" | "games">("students");
  const [searchQuery, setSearchQuery] = useState("");
  const [circumstanceFilter, setCircumstanceFilter] = useState<string>("Tất cả");
  
  // Initial Student List
  const [students, setStudents] = useState<Student[]>(() => {
    const saved = localStorage.getItem("ai_teacher_classroom_students");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    
    // Default high-quality Vietnamese student names for primary school (Lớp 2)
    return [
      { id: "st_1", name: "Nguyễn An Chi", gender: "Nữ", birthday: "2018-05-12", parentPhone: "0912345678", notes: "Học tập tốt, tích cực phát biểu", stars: 12, groupNum: 1, difficultCircumstance: "Không" },
      { id: "st_2", name: "Phạm Minh Đăng", gender: "Nam", birthday: "2018-02-28", parentPhone: "0987654321", notes: "Thích học Toán, hơi nghịch một chút", stars: 10, groupNum: 1, difficultCircumstance: "Không" },
      { id: "st_3", name: "Lê Gia Bảo", gender: "Nam", birthday: "2018-11-15", parentPhone: "0945678901", notes: "Chữ viết đẹp, cẩn thận", stars: 15, groupNum: 2, difficultCircumstance: "Không" },
      { id: "st_4", name: "Trần Khánh Vy", gender: "Nữ", birthday: "2018-09-03", parentPhone: "0934567890", notes: "Ngoan ngoãn, hay giúp đỡ bạn", stars: 14, groupNum: 2, difficultCircumstance: "Không" },
      { id: "st_5", name: "Vũ Hoàng Lâm", gender: "Nam", birthday: "2018-07-22", parentPhone: "0901234567", notes: "Có năng khiếu vẽ tranh", stars: 8, groupNum: 3, difficultCircumstance: "Không" },
      { id: "st_6", name: "Đỗ Bảo Ngọc", gender: "Nữ", birthday: "2018-04-10", parentPhone: "0967890123", notes: "Lớp phó học tập gương mẫu", stars: 18, groupNum: 3, difficultCircumstance: "Không" },
      { id: "st_7", name: "Bùi Tiến Đạt", gender: "Nam", birthday: "2018-12-05", parentPhone: "0978901234", notes: "Cần rèn luyện thêm chữ viết", stars: 6, groupNum: 4, difficultCircumstance: "Nghèo" },
      { id: "st_8", name: "Ngô Thùy Dương", gender: "Nữ", birthday: "2018-08-18", parentPhone: "0923456789", notes: "Hát hay, hay tham gia văn nghệ", stars: 11, groupNum: 4, difficultCircumstance: "Không" },
      { id: "st_9", name: "Phan Anh Tuấn", gender: "Nam", birthday: "2018-01-30", parentPhone: "0956789012", notes: "Hiền lành, còn rụt rè", stars: 7, groupNum: 1, difficultCircumstance: "Mồ côi" },
      { id: "st_10", name: "Trịnh Mai Chi", gender: "Nữ", birthday: "2018-10-14", parentPhone: "0911223344", notes: "Đọc to rõ ràng, chăm chỉ", stars: 13, groupNum: 2, difficultCircumstance: "Không" },
      { id: "st_11", name: "Hoàng Đức Duy", gender: "Nam", birthday: "2018-03-25", parentPhone: "0922334455", notes: "Tư duy nhanh nhạy", stars: 9, groupNum: 3, difficultCircumstance: "Cận nghèo" },
      { id: "st_12", name: "Nguyễn Hà Linh", gender: "Nữ", birthday: "2018-06-08", parentPhone: "0933445566", notes: "Viết chính tả rất tốt", stars: 16, groupNum: 4, difficultCircumstance: "Không" }
    ];
  });

  // Attendance Records
  const [attendance, setAttendance] = useState<Record<string, Record<string, "present" | "excused" | "unexcused">>>(() => {
    const saved = localStorage.getItem("ai_teacher_classroom_attendance");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return {};
  });

  // Current attendance date (defaults to today)
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split("T")[0]);

  // Seating Layout State: maps desk index (0 to 15) to student ID
  const [seating, setSeating] = useState<Record<number, string>>(() => {
    const saved = localStorage.getItem("ai_teacher_classroom_seating");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    // Default assignment
    const initial: Record<number, string> = {};
    for (let i = 0; i < 12; i++) {
      initial[i] = `st_${i + 1}`;
    }
    return initial;
  });

  // Team / Tổ emulation points
  const [teamPoints, setTeamPoints] = useState<Record<number, number>>(() => {
    const saved = localStorage.getItem("ai_teacher_classroom_team_points");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return { 1: 45, 2: 52, 3: 40, 4: 48 };
  });

  // Save states helper
  const saveToLocalStorage = (key: string, data: any) => {
    localStorage.setItem(key, JSON.stringify(data));
  };

  // Student list mutations
  const [isAddingStudent, setIsAddingStudent] = useState(false);
  const [newStudent, setNewStudent] = useState({
    name: "",
    gender: "Nữ" as "Nam" | "Nữ",
    birthday: "2018-01-01",
    parentPhone: "",
    notes: "",
    groupNum: 1,
    difficultCircumstance: "Không" as "Nghèo" | "Cận nghèo" | "Mồ côi" | "Không"
  });

  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudent.name.trim()) return;

    const student: Student = {
      id: "st_" + Date.now(),
      name: newStudent.name.trim(),
      gender: newStudent.gender,
      birthday: newStudent.birthday,
      parentPhone: newStudent.parentPhone.trim(),
      notes: newStudent.notes.trim(),
      stars: 0,
      groupNum: Number(newStudent.groupNum),
      difficultCircumstance: newStudent.difficultCircumstance
    };

    const updated = [...students, student];
    setStudents(updated);
    saveToLocalStorage("ai_teacher_classroom_students", updated);

    // Auto assign seat to first empty spot
    const updatedSeating = { ...seating };
    for (let i = 0; i < 16; i++) {
      if (!updatedSeating[i]) {
        updatedSeating[i] = student.id;
        break;
      }
    }
    setSeating(updatedSeating);
    saveToLocalStorage("ai_teacher_classroom_seating", updatedSeating);

    setNewStudent({
      name: "",
      gender: "Nữ",
      birthday: "2018-01-01",
      parentPhone: "",
      notes: "",
      groupNum: 1,
      difficultCircumstance: "Không"
    });
    setIsAddingStudent(false);
  };

  const handleStartEdit = (std: Student) => {
    setEditingStudentId(std.id);
    setEditingStudent({ ...std });
  };

  const handleSaveEdit = () => {
    if (!editingStudent || !editingStudent.name.trim()) return;
    const updated = students.map(s => s.id === editingStudent.id ? editingStudent : s);
    setStudents(updated);
    saveToLocalStorage("ai_teacher_classroom_students", updated);
    setEditingStudentId(null);
    setEditingStudent(null);
  };

  const handleDeleteStudent = (id: string) => {
    if (profile.role === "viewer") {
      alert("Bạn đang ở chế độ Người xem, không có quyền thực hiện chức năng xóa!");
      return;
    }
    if (confirm("Thầy cô có chắc muốn xóa học sinh này ra khỏi danh sách lớp?")) {
      const updated = students.filter(s => s.id !== id);
      setStudents(updated);
      saveToLocalStorage("ai_teacher_classroom_students", updated);

      // Remove from seating chart
      const updatedSeating = { ...seating };
      Object.keys(updatedSeating).forEach(key => {
        const idx = Number(key);
        if (updatedSeating[idx] === id) {
          delete updatedSeating[idx];
        }
      });
      setSeating(updatedSeating);
      saveToLocalStorage("ai_teacher_classroom_seating", updatedSeating);
    }
  };

  // Attendance adjustments
  const handleSetAttendance = (studentId: string, status: "present" | "excused" | "unexcused") => {
    const dayRecords = attendance[selectedDate] || {};
    const updatedDay = { ...dayRecords, [studentId]: status };
    const updatedAll = { ...attendance, [selectedDate]: updatedDay };
    setAttendance(updatedAll);
    saveToLocalStorage("ai_teacher_classroom_attendance", updatedAll);
  };

  // Star Rewards (Hoa điểm 10)
  const handleAwardStars = (studentId: string, amount: number) => {
    const updated = students.map(s => {
      if (s.id === studentId) {
        const newStars = Math.max(0, s.stars + amount);
        
        // Also award points to their Team
        const updatedTeamPoints = { ...teamPoints };
        updatedTeamPoints[s.groupNum] = Math.max(0, (updatedTeamPoints[s.groupNum] || 0) + amount);
        setTeamPoints(updatedTeamPoints);
        saveToLocalStorage("ai_teacher_classroom_team_points", updatedTeamPoints);

        return { ...s, stars: newStars };
      }
      return s;
    });
    setStudents(updated);
    saveToLocalStorage("ai_teacher_classroom_students", updated);
  };

  // Team Emulation adjust
  const handleAdjustTeamPoints = (teamNum: number, amount: number) => {
    const updated = { ...teamPoints, [teamNum]: Math.max(0, (teamPoints[teamNum] || 0) + amount) };
    setTeamPoints(updated);
    saveToLocalStorage("ai_teacher_classroom_team_points", updated);
  };

  // Seating management
  const [selectedSeatIndex, setSelectedSeatIndex] = useState<number | null>(null);

  const handleSeatClick = (index: number) => {
    if (selectedSeatIndex === null) {
      setSelectedSeatIndex(index);
    } else {
      // Swap seats!
      const updatedSeating = { ...seating };
      const temp = updatedSeating[index];
      updatedSeating[index] = updatedSeating[selectedSeatIndex];
      updatedSeating[selectedSeatIndex] = temp;
      
      setSeating(updatedSeating);
      saveToLocalStorage("ai_teacher_classroom_seating", updatedSeating);
      setSelectedSeatIndex(null);
    }
  };

  const handleAssignToSeat = (seatIdx: number, studentId: string) => {
    const updatedSeating = { ...seating };
    
    // Remove student from any previous seats
    Object.keys(updatedSeating).forEach(key => {
      const idx = Number(key);
      if (updatedSeating[idx] === studentId) {
        delete updatedSeating[idx];
      }
    });

    updatedSeating[seatIdx] = studentId;
    setSeating(updatedSeating);
    saveToLocalStorage("ai_teacher_classroom_seating", updatedSeating);
  };

  const handleAutoSeating = () => {
    if (confirm("Hệ thống sẽ tự động xếp chỗ ngẫu nhiên cho toàn bộ học sinh hiện tại. Cô Nhiên có đồng ý không?")) {
      const shuffledIds = students.map(s => s.id).sort(() => Math.random() - 0.5);
      const updated: Record<number, string> = {};
      shuffledIds.forEach((id, idx) => {
        if (idx < 16) {
          updated[idx] = id;
        }
      });
      setSeating(updated);
      saveToLocalStorage("ai_teacher_classroom_seating", updated);
      setSelectedSeatIndex(null);
    }
  };

  const handleClearSeating = () => {
    if (confirm("Cô có chắc chắn muốn dọn trống sơ đồ lớp để tự sắp xếp thủ công?")) {
      setSeating({});
      saveToLocalStorage("ai_teacher_classroom_seating", {});
      setSelectedSeatIndex(null);
    }
  };

  // Honored Students State
  const [honoredList, setHonoredList] = useState<HonoredStudent[]>(() => {
    const saved = localStorage.getItem("ai_teacher_classroom_honored");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return [
      {
        id: "h_1",
        studentId: "st_6",
        name: "Đỗ Bảo Ngọc",
        category: "🏆 Cán bộ Gương mẫu",
        reason: "Lớp phó học tập gương mẫu, tích cực hỗ trợ các bạn ôn tập bài vở buổi chiều.",
        date: new Date().toISOString().split("T")[0]
      },
      {
        id: "h_2",
        studentId: "st_12",
        name: "Nguyễn Hà Linh",
        category: "🌸 Bông hoa điểm 10",
        reason: "Có tinh thần tự học rất cao, hoàn thành xuất sắc các phiếu bài tập tự nguyện môn Toán.",
        date: new Date().toISOString().split("T")[0]
      },
      {
        id: "h_3",
        studentId: "st_3",
        name: "Lê Gia Bảo",
        category: "🤝 Bạn tốt quanh ta",
        reason: "Chữ viết đẹp, nỗ lực giúp đỡ bạn Tiến Đạt rèn luyện viết chữ sạch đẹp hơn mỗi ngày.",
        date: new Date().toISOString().split("T")[0]
      }
    ];
  });

  const [isAddingHonored, setIsAddingHonored] = useState(false);
  const [editingHonoredId, setEditingHonoredId] = useState<string | null>(null);
  const [honoredForm, setHonoredForm] = useState({
    studentId: "",
    customName: "",
    category: "🌸 Bông hoa điểm 10",
    reason: "",
    date: new Date().toISOString().split("T")[0]
  });

  const handleSaveHonored = (e: React.FormEvent) => {
    e.preventDefault();
    let nameToUse = honoredForm.customName.trim();
    if (honoredForm.studentId) {
      const found = students.find(s => s.id === honoredForm.studentId);
      if (found) nameToUse = found.name;
    }

    if (!nameToUse) {
      alert("Vui lòng chọn học sinh hoặc nhập tên học sinh!");
      return;
    }

    if (editingHonoredId) {
      const updated = honoredList.map(item => {
        if (item.id === editingHonoredId) {
          return {
            ...item,
            studentId: honoredForm.studentId || undefined,
            name: nameToUse,
            category: honoredForm.category,
            reason: honoredForm.reason.trim(),
            date: honoredForm.date
          };
        }
        return item;
      });
      setHonoredList(updated);
      saveToLocalStorage("ai_teacher_classroom_honored", updated);
      setEditingHonoredId(null);
    } else {
      const newItem: HonoredStudent = {
        id: "h_" + Date.now(),
        studentId: honoredForm.studentId || undefined,
        name: nameToUse,
        category: honoredForm.category,
        reason: honoredForm.reason.trim(),
        date: honoredForm.date
      };
      const updated = [newItem, ...honoredList];
      setHonoredList(updated);
      saveToLocalStorage("ai_teacher_classroom_honored", updated);
    }

    // Reset form
    setHonoredForm({
      studentId: "",
      customName: "",
      category: "🌸 Bông hoa điểm 10",
      reason: "",
      date: new Date().toISOString().split("T")[0]
    });
    setIsAddingHonored(false);
  };

  const handleStartEditHonored = (item: HonoredStudent) => {
    setEditingHonoredId(item.id);
    setHonoredForm({
      studentId: item.studentId || "",
      customName: item.studentId ? "" : item.name,
      category: item.category,
      reason: item.reason,
      date: item.date
    });
    setIsAddingHonored(true);
  };

  const handleDeleteHonored = (id: string) => {
    if (profile.role === "viewer") {
      alert("Bạn đang ở chế độ Người xem, không có quyền thực hiện chức năng xóa!");
      return;
    }
    if (confirm("Cô có chắc muốn xóa bản vinh danh này?")) {
      const updated = honoredList.filter(item => item.id !== id);
      setHonoredList(updated);
      saveToLocalStorage("ai_teacher_classroom_honored", updated);
    }
  };

  // Learning Games State & Helpers
  interface LearningGame {
    id: string;
    title: string;
    description: string;
    category: "Toán" | "Tiếng Việt" | "Tiếng Anh" | "Trắc nghiệm" | "Khác";
    url: string;
  }

  const [games, setGames] = useState<LearningGame[]>(() => {
    const saved = localStorage.getItem("ai_teacher_classroom_games");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return [
      {
        id: "g_1",
        title: "Quizizz",
        description: "Hệ thống câu hỏi trắc nghiệm, trò chơi ôn tập kiến thức sinh động và đua điểm trực tuyến.",
        category: "Trắc nghiệm",
        url: "https://quizizz.com"
      },
      {
        id: "g_2",
        title: "Kahoot!",
        description: "Thi đua trả lời trắc nghiệm thời gian thực, thích hợp cho các hoạt động khởi động sôi động đầu giờ học.",
        category: "Trắc nghiệm",
        url: "https://kahoot.it"
      },
      {
        id: "g_3",
        title: "Wordwall",
        description: "Hàng ngàn mẫu trò chơi học tập tương tác sáng tạo như ghép nối, mở hộp quà, bánh xe từ vựng.",
        category: "Khác",
        url: "https://wordwall.net"
      },
      {
        id: "g_4",
        title: "Blooket",
        description: "Học tập tích cực qua chế độ chơi game nhập vai, giúp học sinh vô cùng yêu thích và nhớ lâu.",
        category: "Khác",
        url: "https://blooket.com"
      },
      {
        id: "g_5",
        title: "Trạng Nguyên Tiếng Việt",
        description: "Đấu trường học tập, thi thử Trạng nguyên Tiếng Việt bổ ích và lý thú dành cho học sinh tiểu học.",
        category: "Tiếng Việt",
        url: "https://trangnguyen.edu.vn"
      },
      {
        id: "g_6",
        title: "Violympic Toán Học",
        description: "Sân chơi giải Toán qua mạng Internet uy tín toàn quốc giúp học sinh bồi dưỡng kỹ năng tư duy nhanh.",
        category: "Toán",
        url: "https://violympic.vn"
      }
    ];
  });

  const [isAddingGame, setIsAddingGame] = useState(false);
  const [editingGameId, setEditingGameId] = useState<string | null>(null);
  const [gameForm, setGameForm] = useState({
    title: "",
    description: "",
    category: "Trắc nghiệm" as "Toán" | "Tiếng Việt" | "Tiếng Anh" | "Trắc nghiệm" | "Khác",
    url: ""
  });
  const [gameSearchQuery, setGameSearchQuery] = useState("");
  const [gameCategoryFilter, setGameCategoryFilter] = useState<string>("Tất cả");

  const handleSaveGame = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gameForm.title.trim() || !gameForm.url.trim()) {
      alert("Vui lòng điền đầy đủ tên trò chơi và đường liên kết (URL)!");
      return;
    }

    // Auto prepend https:// if missing
    let formattedUrl = gameForm.url.trim();
    if (!/^https?:\/\//i.test(formattedUrl)) {
      formattedUrl = "https://" + formattedUrl;
    }

    if (editingGameId) {
      const updated = games.map(item => {
        if (item.id === editingGameId) {
          return {
            ...item,
            title: gameForm.title.trim(),
            description: gameForm.description.trim(),
            category: gameForm.category,
            url: formattedUrl
          };
        }
        return item;
      });
      setGames(updated);
      saveToLocalStorage("ai_teacher_classroom_games", updated);
      setEditingGameId(null);
    } else {
      const newItem: LearningGame = {
        id: "g_" + Date.now(),
        title: gameForm.title.trim(),
        description: gameForm.description.trim(),
        category: gameForm.category,
        url: formattedUrl
      };
      const updated = [...games, newItem];
      setGames(updated);
      saveToLocalStorage("ai_teacher_classroom_games", updated);
    }

    // Reset Form
    setGameForm({
      title: "",
      description: "",
      category: "Trắc nghiệm",
      url: ""
    });
    setIsAddingGame(false);
  };

  const handleStartEditGame = (item: LearningGame) => {
    setEditingGameId(item.id);
    setGameForm({
      title: item.title,
      description: item.description,
      category: item.category,
      url: item.url
    });
    setIsAddingGame(true);
  };

  const handleDeleteGame = (id: string) => {
    if (profile.role === "viewer") {
      alert("Bạn đang ở chế độ Người xem, không có quyền thực hiện chức năng xóa!");
      return;
    }
    if (confirm("Cô có chắc muốn xóa liên kết trò chơi này?")) {
      const updated = games.filter(item => item.id !== id);
      setGames(updated);
      saveToLocalStorage("ai_teacher_classroom_games", updated);
    }
  };

  // Wheel of Fortune State
  const [spinning, setSpinning] = useState(false);
  const [selectedWinner, setSelectedWinner] = useState<Student | null>(null);
  const [spinnerLabel, setSpinnerLabel] = useState("Vòng quay may mắn");
  const [spinHistory, setSpinHistory] = useState<string[]>([]);

  const handleSpinWheel = () => {
    if (students.length === 0) return;
    setSpinning(true);
    setSelectedWinner(null);
    
    // Resume audio context on user gesture
    try {
      getAudioContext();
    } catch (e) {
      console.warn("Could not pre-init AudioContext:", e);
    }
    
    // Simulate spinning effect by showing random names fast
    let counter = 0;
    const interval = setInterval(() => {
      const randomStudent = students[Math.floor(Math.random() * students.length)];
      setSpinnerLabel(randomStudent.name);
      
      // Play a playful high-frequency rotation tick
      playTickSound();
      
      counter++;
      if (counter > 15) {
        clearInterval(interval);
        
        // Pick actual winner
        const winner = students[Math.floor(Math.random() * students.length)];
        setSelectedWinner(winner);
        setSpinnerLabel(winner.name);
        setSpinHistory(prev => [winner.name, ...prev.slice(0, 4)]);
        setSpinning(false);
        
        // Play triumphant celebration chime fanfare
        playCelebrationSound();
      }
    }, 120);
  };

  // Helper values
  const filteredStudents = students.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.notes && s.notes.toLowerCase().includes(searchQuery.toLowerCase()));
    
    if (circumstanceFilter === "Tất cả") return matchesSearch;
    if (circumstanceFilter === "Khó khăn") {
      return matchesSearch && s.difficultCircumstance && s.difficultCircumstance !== "Không";
    }
    return matchesSearch && s.difficultCircumstance === circumstanceFilter;
  });

  const getAttendanceCount = (status: "present" | "excused" | "unexcused") => {
    const dayRecords = attendance[selectedDate] || {};
    // If no record exists yet, count all as present as default
    if (Object.keys(dayRecords).length === 0) {
      return status === "present" ? students.length : 0;
    }
    return students.filter(s => {
      const rec = dayRecords[s.id] || "present";
      return rec === status;
    }).length;
  };

  return (
    <div className="space-y-6" id="classroom-management-view">
      {/* Dynamic welcome header bar */}
      <div className="bg-gradient-to-r from-teal-500 via-teal-600 to-emerald-600 p-6 rounded-2xl text-white shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-8 h-8 text-teal-100 bg-white/10 p-1.5 rounded-xl backdrop-blur-sm" />
            <h2 className="text-xl font-bold font-display tracking-tight">Mục Quản lý Lớp học Chủ nhiệm</h2>
          </div>
          <p className="text-xs text-teal-50 font-medium">
            Hồ sơ học sinh • Điểm danh chuyên cần • Sơ đồ lớp chủ động • Tiện ích vinh danh đua tổ
          </p>
        </div>
        <div className="bg-white/10 px-3 py-1.5 rounded-xl backdrop-blur-md text-xs font-semibold border border-white/10">
          Chủ nhiệm: <span className="font-bold text-yellow-300">{profile.name}</span> • Lớp: <span className="font-bold text-yellow-300">{profile.grade}</span>
        </div>
      </div>

      {/* Tabs navigation */}
      <div className="flex flex-wrap items-center gap-2 bg-slate-50 dark:bg-slate-950 p-2 rounded-2xl border border-slate-200/60 dark:border-slate-800/70 shadow-inner">
        <button
          onClick={() => setActiveTab("students")}
          className={`px-4.5 py-2.5 rounded-xl text-xs font-extrabold transition-all duration-200 flex items-center gap-2 active:scale-95 cursor-pointer ${
            activeTab === "students"
              ? "bg-blue-600 dark:bg-blue-600 text-white shadow-md shadow-blue-500/25"
              : "text-slate-600 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <Users className={`w-4.5 h-4.5 transition-colors duration-200 ${activeTab === "students" ? "text-white" : "text-blue-500"}`} />
          Danh sách Học sinh
        </button>
        <button
          onClick={() => setActiveTab("attendance")}
          className={`px-4.5 py-2.5 rounded-xl text-xs font-extrabold transition-all duration-200 flex items-center gap-2 active:scale-95 cursor-pointer ${
            activeTab === "attendance"
              ? "bg-blue-600 dark:bg-blue-600 text-white shadow-md shadow-blue-500/25"
              : "text-slate-600 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <UserCheck className={`w-4.5 h-4.5 transition-colors duration-200 ${activeTab === "attendance" ? "text-white" : "text-emerald-500"}`} />
          Điểm danh & Cộng sao
        </button>
        <button
          onClick={() => setActiveTab("seating")}
          className={`px-4.5 py-2.5 rounded-xl text-xs font-extrabold transition-all duration-200 flex items-center gap-2 active:scale-95 cursor-pointer ${
            activeTab === "seating"
              ? "bg-blue-600 dark:bg-blue-600 text-white shadow-md shadow-blue-500/25"
              : "text-slate-600 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <LayoutGrid className={`w-4.5 h-4.5 transition-colors duration-200 ${activeTab === "seating" ? "text-white" : "text-indigo-500"}`} />
          Sơ đồ lớp học
        </button>
        <button
          onClick={() => setActiveTab("wheel")}
          className={`px-4.5 py-2.5 rounded-xl text-xs font-extrabold transition-all duration-200 flex items-center gap-2 active:scale-95 cursor-pointer ${
            activeTab === "wheel"
              ? "bg-blue-600 dark:bg-blue-600 text-white shadow-md shadow-blue-500/25"
              : "text-slate-600 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <Shuffle className={`w-4.5 h-4.5 transition-colors duration-200 ${activeTab === "wheel" ? "text-white" : "text-purple-500"}`} />
          Vòng quay gọi tên
        </button>
        <button
          onClick={() => setActiveTab("emulation")}
          className={`px-4.5 py-2.5 rounded-xl text-xs font-extrabold transition-all duration-200 flex items-center gap-2 active:scale-95 cursor-pointer ${
            activeTab === "emulation"
              ? "bg-blue-600 dark:bg-blue-600 text-white shadow-md shadow-blue-500/25"
              : "text-slate-600 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <Trophy className={`w-4.5 h-4.5 transition-colors duration-200 ${activeTab === "emulation" ? "text-yellow-300" : "text-amber-500"}`} />
          Bảng thi đua & Vinh danh
        </button>
        <button
          onClick={() => setActiveTab("games")}
          className={`px-4.5 py-2.5 rounded-xl text-xs font-extrabold transition-all duration-200 flex items-center gap-2 active:scale-95 cursor-pointer ${
            activeTab === "games"
              ? "bg-blue-600 dark:bg-blue-600 text-white shadow-md shadow-blue-500/25"
              : "text-slate-600 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <Gamepad2 className={`w-4.5 h-4.5 transition-colors duration-200 ${activeTab === "games" ? "text-white" : "text-rose-500"}`} />
          Trò chơi học tập
        </button>
      </div>

      {/* Main Workspace Area based on selected Tab */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs min-h-[400px]">

        {/* TAB 1: STUDENTS DIRECTORY */}
        {activeTab === "students" && (
          <div className="space-y-4">
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1">
                <div className="relative flex-1 max-w-xs">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
                  <input
                    type="text"
                    placeholder="Tìm tên học sinh, ghi chú..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 focus:border-teal-400 focus:ring-1 focus:ring-teal-400 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-800 dark:text-white outline-none"
                  />
                </div>
                
                {/* Circumstance quick filter */}
                <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Lọc hoàn cảnh:</span>
                  <select
                    value={circumstanceFilter}
                    onChange={(e) => setCircumstanceFilter(e.target.value)}
                    className="bg-transparent border-none text-xs font-bold text-slate-750 dark:text-slate-200 outline-none pr-1 cursor-pointer"
                  >
                    <option value="Tất cả">Tất cả học sinh</option>
                    <option value="Khó khăn">Diện khó khăn (Toàn bộ)</option>
                    <option value="Nghèo">Hộ Nghèo</option>
                    <option value="Cận nghèo">Hộ Cận nghèo</option>
                    <option value="Mồ côi">Mồ côi</option>
                  </select>
                </div>
              </div>

              <button
                onClick={() => setIsAddingStudent(!isAddingStudent)}
                className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition active:scale-95 shadow-sm whitespace-nowrap shrink-0"
              >
                <UserPlus className="w-4 h-4" />
                Thêm học sinh mới
              </button>
            </div>

            {/* Quick stats banner */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              <div className="p-3 bg-teal-50/50 dark:bg-teal-950/10 border border-teal-100 dark:border-teal-900/30 rounded-xl">
                <span className="text-[10px] font-bold text-teal-600 block uppercase">Sĩ số lớp</span>
                <span className="text-xl font-black text-teal-800 dark:text-teal-200">{students.length} Học sinh</span>
              </div>
              <div className="p-3 bg-blue-50/50 dark:bg-blue-950/10 border border-blue-100 dark:border-blue-900/30 rounded-xl">
                <span className="text-[10px] font-bold text-blue-600 block uppercase">Học sinh Nam</span>
                <span className="text-xl font-black text-blue-800 dark:text-blue-200">{students.filter(s => s.gender === "Nam").length} em</span>
              </div>
              <div className="p-3 bg-pink-50/50 dark:bg-pink-950/10 border border-pink-100 dark:border-pink-900/30 rounded-xl">
                <span className="text-[10px] font-bold text-pink-600 block uppercase">Học sinh Nữ</span>
                <span className="text-xl font-black text-pink-800 dark:text-pink-200">{students.filter(s => s.gender === "Nữ").length} em</span>
              </div>
              <div className="p-3 bg-amber-50/50 dark:bg-amber-950/10 border border-amber-100 dark:border-amber-900/30 rounded-xl">
                <span className="text-[10px] font-bold text-amber-600 block uppercase">Tổng sao thi đua</span>
                <span className="text-xl font-black text-amber-800 dark:text-amber-200">{students.reduce((acc, s) => acc + s.stars, 0)} ⭐</span>
              </div>
              <div 
                onClick={() => setCircumstanceFilter(circumstanceFilter === "Khó khăn" ? "Tất cả" : "Khó khăn")}
                className={`p-3 border rounded-xl cursor-pointer transition duration-150 select-none ${
                  circumstanceFilter === "Khó khăn" 
                    ? "bg-rose-500 border-rose-600 text-white shadow-xs" 
                    : "bg-rose-50/50 dark:bg-rose-950/10 border-rose-100 dark:border-rose-900/30 hover:border-rose-300 hover:scale-101"
                }`}
              >
                <span className={`text-[10px] font-bold block uppercase flex items-center gap-1 ${circumstanceFilter === "Khó khăn" ? "text-rose-100" : "text-rose-600"}`}>
                  💝 Hoàn cảnh khó khăn
                </span>
                <span className="text-xl font-black">
                  {students.filter(s => s.difficultCircumstance && s.difficultCircumstance !== "Không").length} em
                </span>
              </div>
            </div>

            {/* Form Add Student */}
            {isAddingStudent && (
              <form onSubmit={handleAddStudent} className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl space-y-3">
                <h3 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider flex items-center gap-1">
                  <UserPlus className="w-4 h-4 text-teal-500" />
                  Điền thông tin học sinh mới
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block mb-1">Họ và tên học sinh:</label>
                    <input
                      type="text"
                      required
                      placeholder="Ví dụ: Nguyễn Minh Thư"
                      value={newStudent.name}
                      onChange={(e) => setNewStudent({...newStudent, name: e.target.value})}
                      className="w-full text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-teal-500 rounded-lg px-3 py-1.5 outline-none text-slate-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block mb-1">Giới tính:</label>
                    <select
                      value={newStudent.gender}
                      onChange={(e) => setNewStudent({...newStudent, gender: e.target.value as any})}
                      className="w-full text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1.5 outline-none text-slate-800 dark:text-white"
                    >
                      <option value="Nữ">Nữ</option>
                      <option value="Nam">Nam</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block mb-1">Ngày sinh:</label>
                    <input
                      type="date"
                      value={newStudent.birthday}
                      onChange={(e) => setNewStudent({...newStudent, birthday: e.target.value})}
                      className="w-full text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-teal-500 rounded-lg px-3 py-1.5 outline-none text-slate-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block mb-1">Số điện thoại phụ huynh:</label>
                    <input
                      type="text"
                      placeholder="0912..."
                      value={newStudent.parentPhone}
                      onChange={(e) => setNewStudent({...newStudent, parentPhone: e.target.value})}
                      className="w-full text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-teal-500 rounded-lg px-3 py-1.5 outline-none text-slate-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block mb-1">Tổ sinh hoạt:</label>
                    <select
                      value={newStudent.groupNum}
                      onChange={(e) => setNewStudent({...newStudent, groupNum: Number(e.target.value)})}
                      className="w-full text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1.5 outline-none text-slate-800 dark:text-white"
                    >
                      <option value={1}>Tổ 1</option>
                      <option value={2}>Tổ 2</option>
                      <option value={3}>Tổ 3</option>
                      <option value={4}>Tổ 4</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block mb-1">Đặc điểm / Ghi chú ban đầu:</label>
                    <input
                      type="text"
                      placeholder="Ít nói, thích toán, viết chậm..."
                      value={newStudent.notes}
                      onChange={(e) => setNewStudent({...newStudent, notes: e.target.value})}
                      className="w-full text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-teal-500 rounded-lg px-3 py-1.5 outline-none text-slate-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block mb-1">Hoàn cảnh khó khăn:</label>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { value: "Không", label: "Bình thường", icon: "🌱" },
                        { value: "Nghèo", label: "Hộ Nghèo", icon: "💝" },
                        { value: "Cận nghèo", label: "Hộ Cận nghèo", icon: "🧡" },
                        { value: "Mồ côi", label: "Mồ côi", icon: "💜" }
                      ].map((opt) => {
                        const isSelected = (newStudent.difficultCircumstance || "Không") === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => setNewStudent({...newStudent, difficultCircumstance: opt.value as any})}
                            className={`px-3 py-1.5 text-xs rounded-xl font-bold flex items-center gap-1 transition duration-150 active:scale-95 cursor-pointer border ${
                              isSelected
                                ? opt.value === "Nghèo"
                                  ? "bg-rose-500 border-rose-500 text-white shadow-xs"
                                  : opt.value === "Cận nghèo"
                                  ? "bg-amber-500 border-amber-500 text-white shadow-xs"
                                  : opt.value === "Mồ côi"
                                  ? "bg-purple-500 border-purple-500 text-white shadow-xs"
                                  : "bg-teal-600 border-teal-600 text-white shadow-xs"
                                : "bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                            }`}
                          >
                            <span>{opt.icon}</span> {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
                <div className="flex justify-end gap-2 text-xs pt-1">
                  <button
                    type="button"
                    onClick={() => setIsAddingStudent(false)}
                    className="px-3 py-1.5 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 text-slate-700 dark:text-slate-300 rounded-lg font-bold"
                  >
                    Hủy bỏ
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-teal-600 hover:bg-teal-500 text-white font-bold rounded-lg shadow-xs"
                  >
                    Lưu học sinh
                  </button>
                </div>
              </form>
            )}

            {/* Students Table / Directory Grid */}
            <div className="overflow-x-auto border border-slate-100 dark:border-slate-800 rounded-xl">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-900 text-slate-500 border-b border-slate-150 dark:border-slate-800">
                    <th className="p-3 font-bold">STT</th>
                    <th className="p-3 font-bold">Họ và tên</th>
                    <th className="p-3 font-bold">Giới tính</th>
                    <th className="p-3 font-bold">Ngày sinh</th>
                    <th className="p-3 font-bold">Tổ</th>
                    <th className="p-3 font-bold">SĐT Phụ huynh</th>
                    <th className="p-3 font-bold">Nhận xét / Đặc điểm nổi bật</th>
                    <th className="p-3 font-bold">Hoàn cảnh</th>
                    <th className="p-3 font-bold text-center">⭐ Sao tích lũy</th>
                    <th className="p-3 font-bold text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                  {filteredStudents.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="p-8 text-center text-slate-400">
                        Không tìm thấy học sinh nào phù hợp với bộ lọc hoặc từ khóa tìm kiếm.
                      </td>
                    </tr>
                  ) : (
                    filteredStudents.map((std, idx) => {
                      const isEditing = editingStudentId === std.id;
                      return (
                        <tr key={std.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/20 transition">
                          <td className="p-3 font-bold text-slate-400">{idx + 1}</td>
                          
                          {isEditing && editingStudent ? (
                            <>
                              <td className="p-3">
                                <input
                                  type="text"
                                  value={editingStudent.name}
                                  onChange={(e) => setEditingStudent({...editingStudent, name: e.target.value})}
                                  className="w-full bg-slate-50 dark:bg-slate-800 border border-teal-300 rounded px-2 py-1 outline-none text-slate-800 dark:text-white"
                                />
                              </td>
                              <td className="p-3">
                                <select
                                  value={editingStudent.gender}
                                  onChange={(e) => setEditingStudent({...editingStudent, gender: e.target.value as any})}
                                  className="bg-slate-50 dark:bg-slate-800 border border-teal-300 rounded px-1.5 py-1 outline-none text-slate-800 dark:text-white"
                                >
                                  <option value="Nữ">Nữ</option>
                                  <option value="Nam">Nam</option>
                                </select>
                              </td>
                              <td className="p-3">
                                <input
                                  type="date"
                                  value={editingStudent.birthday}
                                  onChange={(e) => setEditingStudent({...editingStudent, birthday: e.target.value})}
                                  className="bg-slate-50 dark:bg-slate-800 border border-teal-300 rounded px-2 py-1 outline-none text-slate-800 dark:text-white"
                                />
                              </td>
                              <td className="p-3">
                                <select
                                  value={editingStudent.groupNum}
                                  onChange={(e) => setEditingStudent({...editingStudent, groupNum: Number(e.target.value)})}
                                  className="bg-slate-50 dark:bg-slate-800 border border-teal-300 rounded px-1.5 py-1 outline-none text-slate-800 dark:text-white"
                                >
                                  <option value={1}>Tổ 1</option>
                                  <option value={2}>Tổ 2</option>
                                  <option value={3}>Tổ 3</option>
                                  <option value={4}>Tổ 4</option>
                                </select>
                              </td>
                              <td className="p-3">
                                <input
                                  type="text"
                                  value={editingStudent.parentPhone}
                                  onChange={(e) => setEditingStudent({...editingStudent, parentPhone: e.target.value})}
                                  className="w-full bg-slate-50 dark:bg-slate-800 border border-teal-300 rounded px-2 py-1 outline-none text-slate-850 dark:text-white"
                                />
                              </td>
                              <td className="p-3">
                                <input
                                  type="text"
                                  value={editingStudent.notes}
                                  onChange={(e) => setEditingStudent({...editingStudent, notes: e.target.value})}
                                  className="w-full bg-slate-50 dark:bg-slate-800 border border-teal-300 rounded px-2 py-1 outline-none text-slate-850 dark:text-white"
                                />
                              </td>
                              <td className="p-3">
                                <div className="grid grid-cols-2 gap-1 min-w-[155px]">
                                  {[
                                    { value: "Không", label: "Không", icon: "🌱" },
                                    { value: "Nghèo", label: "Nghèo", icon: "💝" },
                                    { value: "Cận nghèo", label: "Cận nghèo", icon: "🧡" },
                                    { value: "Mồ côi", label: "Mồ côi", icon: "💜" }
                                  ].map((opt) => {
                                    const isSelected = (editingStudent.difficultCircumstance || "Không") === opt.value;
                                    return (
                                      <button
                                        key={opt.value}
                                        type="button"
                                        onClick={() => setEditingStudent({...editingStudent, difficultCircumstance: opt.value as any})}
                                        className={`px-1.5 py-1 text-[9px] rounded-md font-extrabold flex items-center justify-center gap-0.5 transition duration-100 cursor-pointer border ${
                                          isSelected
                                            ? opt.value === "Nghèo"
                                              ? "bg-rose-500 border-rose-500 text-white"
                                              : opt.value === "Cận nghèo"
                                              ? "bg-amber-500 border-amber-500 text-white"
                                              : opt.value === "Mồ côi"
                                              ? "bg-purple-500 border-purple-500 text-white"
                                              : "bg-teal-600 border-teal-600 text-white"
                                            : "bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                                        }`}
                                      >
                                        <span>{opt.icon}</span>{opt.label}
                                      </button>
                                    );
                                  })}
                                </div>
                              </td>
                              <td className="p-3 text-center">
                                <input
                                  type="number"
                                  value={editingStudent.stars}
                                  onChange={(e) => setEditingStudent({...editingStudent, stars: Number(e.target.value)})}
                                  className="w-16 text-center bg-slate-50 dark:bg-slate-800 border border-teal-300 rounded px-2 py-1 outline-none text-slate-850 dark:text-white"
                                />
                              </td>
                              <td className="p-3 text-right shrink-0">
                                <div className="flex justify-end gap-1.5">
                                  <button
                                    onClick={handleSaveEdit}
                                    className="p-1 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-slate-800 rounded transition"
                                    title="Lưu"
                                  >
                                    <Save className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={() => setEditingStudentId(null)}
                                    className="p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition"
                                    title="Hủy"
                                  >
                                    <X className="w-4 h-4" />
                                  </button>
                                </div>
                              </td>
                            </>
                          ) : (
                            <>
                              <td className="p-3 font-semibold text-slate-800 dark:text-slate-200">
                                {std.name}
                                {std.notes && std.notes.includes("Lớp phó") && (
                                  <span className="ml-1.5 text-[9px] font-bold px-1 py-0.2 bg-teal-100 text-teal-700 dark:bg-teal-950/40 dark:text-teal-300 rounded">Ban cán sự</span>
                                )}
                              </td>
                              <td className="p-3">
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  std.gender === "Nữ" ? "bg-pink-100 text-pink-700 dark:bg-pink-950/20 dark:text-pink-300" : "bg-blue-100 text-blue-700 dark:bg-blue-950/20 dark:text-blue-300"
                                }`}>
                                  {std.gender}
                                </span>
                              </td>
                              <td className="p-3 text-slate-500">
                                {new Date(std.birthday).toLocaleDateString("vi-VN")}
                              </td>
                              <td className="p-3 font-bold text-slate-700 dark:text-slate-300">
                                Tổ {std.groupNum}
                              </td>
                              <td className="p-3 font-mono text-slate-500">
                                {std.parentPhone || "—"}
                              </td>
                              <td className="p-3 text-slate-600 dark:text-slate-400 max-w-[200px] truncate" title={std.notes}>
                                {std.notes || <span className="italic text-slate-300">Không có ghi chú</span>}
                              </td>
                              <td className="p-3">
                                {std.difficultCircumstance && std.difficultCircumstance !== "Không" ? (
                                  <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold inline-flex items-center gap-1 shadow-2xs ${
                                    std.difficultCircumstance === "Nghèo" 
                                      ? "bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-350 border border-rose-150 dark:border-rose-900/40" 
                                      : std.difficultCircumstance === "Cận nghèo"
                                      ? "bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-350 border border-amber-150 dark:border-amber-900/40"
                                      : "bg-purple-50 text-purple-700 dark:bg-purple-950/30 dark:text-purple-350 border border-purple-150 dark:border-purple-900/40"
                                  }`}>
                                    {std.difficultCircumstance === "Nghèo" ? "💝 Hộ Nghèo" : std.difficultCircumstance === "Cận nghèo" ? "🧡 Cận nghèo" : "💜 Mồ côi"}
                                  </span>
                                ) : (
                                  <span className="text-slate-300 dark:text-slate-700 text-[11px]">—</span>
                                )}
                              </td>
                              <td className="p-3 text-center font-bold text-amber-500 text-sm">
                                {std.stars} ⭐
                              </td>
                              <td className="p-3 text-right">
                                <div className="flex justify-end gap-1 text-slate-400 hover:text-slate-700 transition duration-150">
                                  <button
                                    onClick={() => handleStartEdit(std)}
                                    className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-teal-600 transition"
                                    title="Sửa"
                                  >
                                    <Edit2 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteStudent(std.id)}
                                    className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-rose-600 transition"
                                    title="Xóa"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </>
                          )}
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: ATTENDANCE & GOOD DEEDS TRACKER */}
        {activeTab === "attendance" && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-850 pb-4">
              <div>
                <h3 className="font-bold text-slate-800 dark:text-white text-base">Điểm danh & Tuyên dương Học sinh hằng ngày</h3>
                <p className="text-xs text-slate-400 mt-0.5">Nhấp để cập nhật nhanh việc có mặt và cộng sao (Hoa điểm mười) tích lũy trong ngày</p>
              </div>

              {/* Date Selector */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-600 whitespace-nowrap">Chọn ngày:</span>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1 text-xs font-bold text-slate-700 dark:text-white outline-none cursor-pointer"
                />
              </div>
            </div>

            {/* Attendance Overview metrics */}
            <div className="grid grid-cols-3 gap-4 p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800/50 rounded-2xl">
              <div className="text-center border-r border-slate-200/80 dark:border-slate-800/80">
                <span className="text-[10px] font-bold text-emerald-600 block uppercase">Có mặt</span>
                <span className="text-2xl font-black text-emerald-700 dark:text-emerald-400">
                  {getAttendanceCount("present")}
                  <span className="text-xs text-slate-400 font-normal">/{students.length} em</span>
                </span>
              </div>
              <div className="text-center border-r border-slate-200/80 dark:border-slate-800/80">
                <span className="text-[10px] font-bold text-amber-600 block uppercase">Vắng có phép</span>
                <span className="text-2xl font-black text-amber-700 dark:text-amber-400">{getAttendanceCount("excused")}</span>
              </div>
              <div className="text-center">
                <span className="text-[10px] font-bold text-rose-600 block uppercase">Vắng không phép</span>
                <span className="text-2xl font-black text-rose-700 dark:text-rose-400">{getAttendanceCount("unexcused")}</span>
              </div>
            </div>

            {/* Grid List for Attendance & Quick Point System */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {students.map((student) => {
                const dayRecord = attendance[selectedDate] || {};
                const currentStatus = dayRecord[student.id] || "present";

                return (
                  <div
                    key={student.id}
                    className={`p-4 rounded-2xl border flex items-center justify-between gap-4 transition duration-150 ${
                      currentStatus === "present"
                        ? "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-teal-200 dark:hover:border-teal-900/40"
                        : currentStatus === "excused"
                          ? "bg-amber-50/30 dark:bg-amber-950/10 border-amber-200/60 dark:border-amber-900/30"
                          : "bg-rose-50/30 dark:bg-rose-950/10 border-rose-200/60 dark:border-rose-900/30"
                    }`}
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 truncate">
                          {student.name}
                        </h4>
                        <span className="text-[10px] font-bold text-slate-400 whitespace-nowrap bg-slate-100 dark:bg-slate-800 px-1.5 py-0.2 rounded">
                          Tổ {student.groupNum}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[10px] font-semibold">
                        <span className="text-amber-500">⭐ {student.stars} Sao</span>
                        <span className="text-slate-300 dark:text-slate-700">•</span>
                        <span className="text-slate-400 truncate">{student.notes || "Chưa có ghi chú hôm nay"}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {/* Attendance Buttons */}
                      <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden shrink-0">
                        <button
                          onClick={() => handleSetAttendance(student.id, "present")}
                          className={`px-2.5 py-1 text-[10px] font-bold transition ${
                            currentStatus === "present"
                              ? "bg-emerald-600 text-white"
                              : "bg-slate-50 dark:bg-slate-800 text-slate-500 hover:bg-slate-100"
                          }`}
                          title="Có mặt học tập"
                        >
                          Có mặt
                        </button>
                        <button
                          onClick={() => handleSetAttendance(student.id, "excused")}
                          className={`px-2.5 py-1 text-[10px] font-bold transition ${
                            currentStatus === "excused"
                              ? "bg-amber-500 text-white"
                              : "bg-slate-50 dark:bg-slate-800 text-slate-500 hover:bg-slate-100"
                          }`}
                          title="Xin phép nghỉ"
                        >
                          Phép
                        </button>
                        <button
                          onClick={() => handleSetAttendance(student.id, "unexcused")}
                          className={`px-2 py-1 text-[10px] font-bold transition ${
                            currentStatus === "unexcused"
                              ? "bg-rose-500 text-white"
                              : "bg-slate-50 dark:bg-slate-800 text-slate-500 hover:bg-slate-100"
                          }`}
                          title="Nghỉ tự do"
                        >
                          Vắng
                        </button>
                      </div>

                      {/* Spark Point Givers (Cộng Sao thi đua) */}
                      <div className="flex items-center gap-1 bg-amber-50/50 dark:bg-slate-850 border border-amber-100 dark:border-slate-800 px-1.5 py-1 rounded-xl">
                        <button
                          onClick={() => handleAwardStars(student.id, -1)}
                          className="w-5 h-5 rounded-md bg-white dark:bg-slate-800 text-slate-500 hover:text-rose-600 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-xs font-bold transition active:scale-90"
                          title="Trừ 1 sao"
                        >
                          -1
                        </button>
                        <span className="text-[10px] font-extrabold text-amber-600 px-1">⭐</span>
                        <button
                          onClick={() => handleAwardStars(student.id, 1)}
                          className="w-5 h-5 rounded-md bg-teal-500 text-white hover:bg-teal-400 flex items-center justify-center text-xs font-bold transition active:scale-90"
                          title="Tặng 1 sao thưởng"
                        >
                          +1
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: SEATING CHART */}
        {activeTab === "seating" && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-850 pb-4">
              <div>
                <h3 className="font-bold text-slate-800 dark:text-white text-base">Sơ đồ vị trí chỗ ngồi lớp học</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Mô phỏng 16 bàn học của học sinh. Để đổi vị trí, cô Nhiên hãy nhấp vào 2 học sinh liên tục để hoán đổi chỗ cho nhau!
                </p>
              </div>

              {/* Seating controls */}
              <div className="flex items-center gap-2">
                <button
                  onClick={handleAutoSeating}
                  className="px-3 py-1.5 bg-teal-50 dark:bg-teal-950/20 hover:bg-teal-100 text-teal-600 dark:text-teal-400 font-bold text-xs rounded-xl flex items-center gap-1 transition"
                  title="Xếp chỗ ngẫu nhiên"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  Xếp chỗ nhanh
                </button>
                <button
                  onClick={handleClearSeating}
                  className="px-3 py-1.5 bg-slate-50 dark:bg-slate-850 hover:bg-slate-100 text-rose-500 font-bold text-xs rounded-xl border border-slate-200 dark:border-slate-800 transition"
                  title="Dọn bàn trống"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Bắt đầu lại
                </button>
              </div>
            </div>

            {selectedSeatIndex !== null && (
              <div className="p-3 bg-teal-50 dark:bg-teal-950/20 text-teal-700 dark:text-teal-300 text-xs font-bold rounded-xl flex items-center justify-between">
                <span>
                  📍 Cô đang chọn Bàn số {selectedSeatIndex + 1}. Nhấp tiếp vào bàn bất kỳ khác để HOÁN ĐỔI, hoặc chọn học sinh dự bị bên dưới để xếp vào bàn.
                </span>
                <button
                  onClick={() => setSelectedSeatIndex(null)}
                  className="px-2 py-0.5 bg-white dark:bg-slate-800 rounded text-[10px] text-slate-500 hover:text-slate-700 transition"
                >
                  Bỏ chọn
                </button>
              </div>
            )}

            {/* Blackboard Indicator */}
            <div className="w-full max-w-lg mx-auto bg-slate-800 text-slate-200 py-2.5 rounded-xl text-center text-xs font-bold tracking-widest shadow-xs relative overflow-hidden">
              <div className="absolute left-0 top-0 h-full w-2 bg-emerald-500"></div>
              <span>BẢNG ĐEN GIẢNG DẠY (BỤC GIẢNG)</span>
              <div className="absolute right-0 top-0 h-full w-2 bg-emerald-500"></div>
            </div>

            {/* 4x4 Desks Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4">
              {Array.from({ length: 16 }).map((_, idx) => {
                const studentId = seating[idx];
                const student = students.find(s => s.id === studentId);
                const isSelected = selectedSeatIndex === idx;

                return (
                  <div
                    key={idx}
                    onClick={() => handleSeatClick(idx)}
                    className={`aspect-video rounded-2xl p-3 border-2 transition duration-200 cursor-pointer flex flex-col justify-between relative overflow-hidden ${
                      isSelected
                        ? "border-teal-500 bg-teal-50/40 dark:bg-teal-950/15 shadow-md shadow-teal-500/10 scale-102"
                        : student
                          ? "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-teal-300 dark:hover:border-teal-900 shadow-xs"
                          : "border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/30 hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black text-slate-300 dark:text-slate-700">
                        BÀN {idx + 1}
                      </span>
                      {student && (
                        <span className={`w-1.5 h-1.5 rounded-full ${student.gender === "Nữ" ? "bg-pink-500" : "bg-blue-500"}`} />
                      )}
                    </div>

                    {student ? (
                      <div>
                        <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 line-clamp-1">
                          {student.name}
                        </h4>
                        <div className="flex items-center justify-between text-[9px] font-semibold text-slate-400 mt-1">
                          <span>⭐ {student.stars} sao</span>
                          <span>Tổ {student.groupNum}</span>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-2 text-[10px] font-bold text-slate-400 italic">
                        + Để trống
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Backlog students not assigned to seating if any */}
            <div className="bg-slate-50 dark:bg-slate-950/60 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800">
              <h4 className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-2">
                Học sinh chưa được xếp chỗ (Bấm bàn ở trên, sau đó bấm chọn học sinh dưới đây để ngồi):
              </h4>
              <div className="flex flex-wrap gap-2">
                {students.map(s => {
                  const isSeated = Object.values(seating).includes(s.id);
                  return (
                    <button
                      key={s.id}
                      onClick={() => {
                        if (selectedSeatIndex !== null) {
                          handleAssignToSeat(selectedSeatIndex, s.id);
                          setSelectedSeatIndex(null);
                        } else {
                          alert("Thầy cô hãy bấm vào 1 bàn trống phía trên trước để chọn vị trí xếp!");
                        }
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                        isSeated
                          ? "bg-slate-100 dark:bg-slate-850 text-slate-400 cursor-not-allowed border border-slate-200/30"
                          : "bg-white dark:bg-slate-900 border border-slate-200 hover:border-teal-400 hover:text-teal-600 dark:border-slate-800 shadow-xs"
                      }`}
                      disabled={isSeated}
                    >
                      {s.name} {isSeated && "✔️"}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: LUCKY WHEEL */}
        {activeTab === "wheel" && (
          <div className="space-y-6">
            <div className="border-b border-slate-100 dark:border-slate-850 pb-4">
              <h3 className="font-bold text-slate-800 dark:text-white text-base">Vòng quay gọi tên & Chia nhóm ngẫu nhiên</h3>
              <p className="text-xs text-slate-400 mt-0.5">Tiện ích giúp cô Nhiên tạo không khí sôi nổi, công bằng khi kiểm tra bài cũ hoặc chia đội nhóm học tập trong lớp</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              {/* Box 1: Wheel of Fortune */}
              <div className="bg-gradient-to-br from-slate-50 to-teal-50/20 dark:from-slate-950 dark:to-teal-950/10 p-6 rounded-2xl border border-slate-200 dark:border-slate-850 text-center space-y-6 relative overflow-hidden">
                <div className="absolute top-3 left-3 bg-teal-500/10 text-teal-600 dark:text-teal-400 px-2.5 py-1 rounded-xl text-[10px] font-bold uppercase tracking-wider">
                  Vòng quay may mắn
                </div>

                <div className="pt-6">
                  {/* Visual Circle Spinner mockup */}
                  <div className="w-48 h-48 rounded-full border-4 border-teal-500 mx-auto flex items-center justify-center bg-white dark:bg-slate-900 shadow-lg relative animate-fade-in">
                    {/* Inner spinning circle visual */}
                    <div className={`w-40 h-40 rounded-full border-2 border-dashed border-teal-300 flex items-center justify-center p-3 text-center transition ${
                      spinning ? "animate-spin" : ""
                    }`}>
                      <span className={`font-black font-display text-base tracking-tight ${
                        selectedWinner ? "text-teal-600 dark:text-teal-400 scale-105" : "text-slate-400"
                      }`}>
                        {spinnerLabel}
                      </span>
                    </div>
                    {/* Pointer arrow */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 -mt-2 w-0 h-0 border-l-8 border-r-8 border-b-12 border-l-transparent border-r-transparent border-b-teal-600"></div>
                  </div>
                </div>

                <div className="space-y-3">
                  <button
                    onClick={handleSpinWheel}
                    disabled={spinning || students.length === 0}
                    className="px-6 py-2.5 bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-400 hover:to-emerald-500 disabled:from-slate-300 disabled:cursor-not-allowed text-white font-extrabold text-sm rounded-xl transition shadow-md shadow-teal-500/10 active:scale-95"
                  >
                    {spinning ? "ĐANG QUAY..." : "BẮT ĐẦU QUAY!"}
                  </button>

                  {selectedWinner && (
                    <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-teal-100 dark:border-teal-950/60 max-w-xs mx-auto animate-fade-in">
                      <span className="text-[10px] font-black text-amber-500 uppercase flex items-center justify-center gap-1">
                        <Sparkles className="w-3.5 h-3.5" /> Chúc mừng học sinh!
                      </span>
                      <p className="text-xs font-bold text-slate-700 dark:text-white mt-1">
                        {selectedWinner.name} (Tổ {selectedWinner.groupNum})
                      </p>
                      <button
                        onClick={() => handleAwardStars(selectedWinner.id, 2)}
                        className="mt-2 px-3 py-1 bg-amber-500 hover:bg-amber-400 text-white font-bold text-[10px] rounded-lg transition"
                      >
                        ⭐ Thưởng +2 Sao Tuyên Dương
                      </button>
                    </div>
                  )}
                </div>

                {/* Spin History */}
                {spinHistory.length > 0 && (
                  <div className="text-left pt-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Lịch sử lượt gọi:</span>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {spinHistory.map((name, i) => (
                        <span key={i} className="text-[10px] bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-lg px-2 py-0.5 text-slate-500">
                          {name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Box 2: Random Group Divider */}
              <GroupDivider students={students} />

            </div>
          </div>
        )}

        {/* TAB 5: CLASS EMULATION (THI ĐUA TỔ) */}
        {activeTab === "emulation" && (
          <div className="space-y-6">
            <div className="border-b border-slate-100 dark:border-slate-850 pb-4">
              <h3 className="font-bold text-slate-800 dark:text-white text-base">Bảng vinh danh Học sinh & Đua điểm các Tổ</h3>
              <p className="text-xs text-slate-400 mt-0.5">Thầy cô ghi nhận vinh danh các gương sáng học sinh xuất sắc và chấm điểm thi đua đồng đội giữa các Tổ</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Left Column: Teacher's Custom Honor Board & Quick Star Reference */}
              <div className="space-y-6">
                
                {/* Header and Add button */}
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Crown className="w-4 h-4 text-amber-500" />
                    Góc Tuyên Dương: Học sinh được Vinh danh
                  </h4>
                  {!isAddingHonored && (
                    <button
                      onClick={() => {
                        setEditingHonoredId(null);
                        setHonoredForm({
                          studentId: "",
                          customName: "",
                          category: "🌸 Bông hoa điểm 10",
                          reason: "",
                          date: new Date().toISOString().split("T")[0]
                        });
                        setIsAddingHonored(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-white text-[11px] font-extrabold rounded-xl shadow-xs transition active:scale-95 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Ghi vinh danh mới
                    </button>
                  )}
                </div>

                {/* Form to Add / Edit custom honoree */}
                {isAddingHonored && (
                  <form onSubmit={handleSaveHonored} className="bg-amber-50/50 dark:bg-amber-950/10 border border-amber-200/60 dark:border-amber-900/40 p-4 rounded-2xl space-y-3.5 animate-fade-in text-left">
                    <div className="flex items-center justify-between border-b border-amber-200/30 pb-2">
                      <span className="text-[11px] font-black text-amber-700 dark:text-amber-300 uppercase tracking-wider">
                        {editingHonoredId ? "✏️ Chỉnh sửa bản vinh danh" : "🌟 Thêm học sinh vinh danh"}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setIsAddingHonored(false);
                          setEditingHonoredId(null);
                        }}
                        className="text-amber-600 hover:text-amber-800 dark:text-amber-400 p-0.5"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1">Chọn Học sinh lớp:</label>
                        <select
                          value={honoredForm.studentId}
                          onChange={(e) => setHonoredForm({ ...honoredForm, studentId: e.target.value, customName: e.target.value ? "" : honoredForm.customName })}
                          className="w-full text-xs p-2 bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-800 rounded-lg outline-hidden focus:border-amber-400"
                        >
                          <option value="">-- Chọn học sinh có sẵn --</option>
                          {students.map(s => (
                            <option key={s.id} value={s.id}>{s.name} (Tổ {s.groupNum})</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1">Hoặc tự ghi tên khác:</label>
                        <input
                          type="text"
                          value={honoredForm.customName}
                          disabled={!!honoredForm.studentId}
                          onChange={(e) => setHonoredForm({ ...honoredForm, customName: e.target.value })}
                          placeholder="Nhập tên học sinh tự do..."
                          className="w-full text-xs p-2 bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-800 rounded-lg outline-hidden focus:border-amber-400 disabled:bg-slate-100 dark:disabled:bg-slate-950"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1">Danh hiệu tuyên dương:</label>
                        <select
                          value={honoredForm.category}
                          onChange={(e) => setHonoredForm({ ...honoredForm, category: e.target.value })}
                          className="w-full text-xs p-2 bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-800 rounded-lg outline-hidden focus:border-amber-400"
                        >
                          <option value="🌸 Bông hoa điểm 10">🌸 Bông hoa điểm 10</option>
                          <option value="🏆 Học sinh Xuất sắc">🏆 Học sinh Xuất sắc</option>
                          <option value="⭐ Cán bộ Gương mẫu">⭐ Cán bộ Gương mẫu</option>
                          <option value="🤝 Bạn tốt quanh ta">🤝 Bạn tốt quanh ta</option>
                          <option value="💪 Dũng sĩ việc tốt">💪 Dũng sĩ việc tốt</option>
                          <option value="📚 Kiện tướng Chuyên cần">📚 Kiện tướng Chuyên cần</option>
                          <option value="🎨 Tài năng Nhí">🎨 Tài năng Nhí</option>
                          <option value="🌱 Gương sáng vượt khó">🌱 Gương sáng vượt khó</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1">Ngày vinh danh:</label>
                        <input
                          type="date"
                          value={honoredForm.date}
                          onChange={(e) => setHonoredForm({ ...honoredForm, date: e.target.value })}
                          className="w-full text-xs p-2 bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-800 rounded-lg outline-hidden focus:border-amber-400"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-1">Lý do vinh danh / Thành tích cụ thể:</label>
                      <textarea
                        value={honoredForm.reason}
                        onChange={(e) => setHonoredForm({ ...honoredForm, reason: e.target.value })}
                        placeholder="Nhập chi tiết ví dụ: Chăm chỉ dọn lớp, giúp bạn Minh tiến bộ môn tiếng Việt..."
                        rows={2.5}
                        className="w-full text-xs p-2 bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-800 rounded-lg outline-hidden focus:border-amber-400"
                        required
                      />
                    </div>

                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setIsAddingHonored(false);
                          setEditingHonoredId(null);
                        }}
                        className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-600 dark:text-slate-300 text-xs font-bold rounded-xl transition cursor-pointer"
                      >
                        Hủy bỏ
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-white text-xs font-extrabold rounded-xl transition cursor-pointer"
                      >
                        {editingHonoredId ? "Cập nhật" : "Lưu vinh danh"}
                      </button>
                    </div>
                  </form>
                )}

                {/* List of Honored Students */}
                <div className="space-y-3">
                  {honoredList.length === 0 ? (
                    <div className="text-center py-8 bg-slate-50/50 dark:bg-slate-900/10 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
                      <span className="text-3xl block">🏆</span>
                      <p className="text-xs font-bold text-slate-400 mt-2">Chưa có học sinh nào được ghi nhận vinh danh hôm nay.</p>
                      <p className="text-[10px] text-slate-400">Cô hãy nhấn nút "Ghi vinh danh mới" ở trên để ghi nhận gương sáng lớp mình nhé!</p>
                    </div>
                  ) : (
                    honoredList.map((item) => {
                      // Determine visual styling based on category
                      const getStyle = () => {
                        const cat = item.category;
                        if (cat.includes("hoa")) return "bg-rose-50/70 border-rose-100 text-rose-900 dark:bg-rose-950/25 dark:text-rose-200 dark:border-rose-950/40";
                        if (cat.includes("Xuất sắc")) return "bg-amber-50/80 border-amber-200/70 text-amber-900 dark:bg-amber-950/25 dark:text-amber-200 dark:border-amber-950/40";
                        if (cat.includes("Cán bộ") || cat.includes("gương mẫu")) return "bg-blue-50/70 border-blue-100 text-blue-900 dark:bg-blue-950/25 dark:text-blue-200 dark:border-blue-950/40";
                        if (cat.includes("Bạn tốt")) return "bg-emerald-50/70 border-emerald-100 text-emerald-900 dark:bg-emerald-950/25 dark:text-emerald-200 dark:border-emerald-950/40";
                        if (cat.includes("Dũng sĩ") || cat.includes("việc tốt")) return "bg-purple-50/70 border-purple-100 text-purple-900 dark:bg-purple-950/25 dark:text-purple-200 dark:border-purple-950/40";
                        if (cat.includes("Chuyên cần")) return "bg-teal-50/70 border-teal-100 text-teal-900 dark:bg-teal-950/25 dark:text-teal-200 dark:border-teal-950/40";
                        return "bg-slate-50 dark:bg-slate-900 border-slate-150 dark:border-slate-850 text-slate-800 dark:text-slate-200";
                      };

                      return (
                        <div
                          key={item.id}
                          className={`p-4 rounded-2xl border transition duration-150 hover:shadow-xs relative group ${getStyle()}`}
                        >
                          {/* Edit / Delete action buttons */}
                          <div className="absolute top-3.5 right-3.5 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => handleStartEditHonored(item)}
                              className="p-1 bg-white dark:bg-slate-900 hover:bg-slate-100 text-slate-500 rounded-md border border-slate-200 dark:border-slate-800"
                              title="Sửa vinh danh"
                            >
                              <Edit2 className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => handleDeleteHonored(item.id)}
                              className="p-1 bg-white dark:bg-slate-900 hover:bg-red-50 text-red-500 rounded-md border border-slate-200 dark:border-slate-800"
                              title="Xóa vinh danh"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>

                          <div className="flex items-start gap-3 text-left">
                            <div className="w-8 h-8 rounded-full flex items-center justify-center text-base bg-white dark:bg-slate-800 shadow-xs shrink-0">
                              {item.category.includes("hoa") ? "🌸" : item.category.includes("Xuất sắc") ? "👑" : item.category.includes("Cán bộ") ? "⭐" : item.category.includes("Bạn") ? "🤝" : item.category.includes("Dũng sĩ") ? "💪" : "🏅"}
                            </div>
                            <div className="space-y-1 pr-14">
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                <h4 className="text-sm font-black tracking-tight">{item.name}</h4>
                                <span className="inline-block px-1.5 py-0.2 bg-white/70 dark:bg-black/30 text-[9px] font-extrabold rounded-md uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                  {item.category}
                                </span>
                              </div>
                              <p className="text-xs font-semibold leading-relaxed text-slate-700 dark:text-slate-300">
                                "{item.reason}"
                              </p>
                              <p className="text-[9px] text-slate-400 font-bold flex items-center gap-1 uppercase">
                                📅 Ngày ghi nhận: {item.date}
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Stars Leaderboard for Quick Pre-fill Reference */}
                <div className="pt-4 border-t border-dashed border-slate-200 dark:border-slate-800 text-left">
                  <h5 className="text-[11px] font-black text-slate-400 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                    <Star className="w-3.5 h-3.5 text-amber-400" />
                    Bảng đề xuất học sinh nhiều Sao thi đua (Cô click để vinh danh nhanh)
                  </h5>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {students
                      .sort((a, b) => b.stars - a.stars)
                      .slice(0, 4)
                      .map((std, idx) => (
                        <div key={std.id} className="flex items-center justify-between p-3 bg-slate-50/50 dark:bg-slate-900/40 rounded-xl border border-slate-150 dark:border-slate-850 text-xs">
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-slate-400">{idx + 1}.</span>
                            <div>
                              <p className="font-bold text-slate-700 dark:text-slate-300">{std.name}</p>
                              <p className="text-[9px] text-slate-400 font-semibold">Tổ {std.groupNum} • {std.stars} ⭐</p>
                            </div>
                          </div>
                          <button
                            onClick={() => {
                              setEditingHonoredId(null);
                              setHonoredForm({
                                studentId: std.id,
                                customName: "",
                                category: std.stars >= 15 ? "🏆 Học sinh Xuất sắc" : "🌸 Bông hoa điểm 10",
                                reason: std.notes || `Đạt thành tích tốt tuần này với ${std.stars} ngôi sao tuyên dương học tập.`,
                                date: new Date().toISOString().split("T")[0]
                              });
                              setIsAddingHonored(true);
                              
                              // Scroll container or window up smoothly
                              window.scrollTo({ top: 150, behavior: "smooth" });
                            }}
                            className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/30 dark:hover:bg-amber-900/40 text-amber-600 dark:text-amber-400 font-extrabold text-[10px] rounded-lg transition cursor-pointer"
                          >
                            🏆 Vinh danh
                          </button>
                        </div>
                      ))}
                  </div>
                </div>

              </div>

              {/* Right Column: Teams Emulation Progress Bar */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-teal-600" />
                  Điểm thi đua đồng đội giữa các Tổ
                </h4>

                <div className="bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-850 p-5 rounded-2xl space-y-4">
                  {[1, 2, 3, 4].map((teamNum) => {
                    const points = teamPoints[teamNum] || 0;
                    // Max score estimation for bar width
                    const maxPoints = Math.max(...(Object.values(teamPoints) as number[]), 10);
                    const percentage = Math.min(100, Math.round((points / maxPoints) * 100));

                    return (
                      <div key={teamNum} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-bold">
                          <span className="text-slate-700 dark:text-slate-300">Tổ {teamNum}</span>
                          <div className="flex items-center gap-1.5">
                            <span className="text-teal-600 dark:text-teal-400 font-extrabold">{points} điểm</span>
                            <div className="flex items-center border border-slate-200 dark:border-slate-800 rounded-md overflow-hidden">
                              <button
                                onClick={() => handleAdjustTeamPoints(teamNum, -1)}
                                className="px-1.5 py-0.2 bg-white dark:bg-slate-900 hover:bg-slate-100 text-slate-500 font-bold border-r border-slate-200"
                                title="Trừ 1 điểm"
                              >
                                -
                              </button>
                              <button
                                onClick={() => handleAdjustTeamPoints(teamNum, 1)}
                                className="px-1.5 py-0.2 bg-white dark:bg-slate-900 hover:bg-slate-100 text-slate-500 font-bold"
                                title="Cộng 1 điểm"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Bar */}
                        <div className="h-3.5 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-teal-500 to-emerald-500 transition-all duration-300 rounded-full"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: EDUCATIONAL GAMES */}
        {activeTab === "games" && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
                {/* Search bar */}
                <div className="relative flex-1 max-w-sm">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
                  <input
                    type="text"
                    placeholder="Tìm tên trò chơi, mô tả..."
                    value={gameSearchQuery}
                    onChange={(e) => setGameSearchQuery(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 focus:border-teal-400 focus:ring-1 focus:ring-teal-400 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-800 dark:text-white outline-none"
                  />
                </div>

                {/* Category Filter */}
                <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Chủ đề:</span>
                  <select
                    value={gameCategoryFilter}
                    onChange={(e) => setGameCategoryFilter(e.target.value)}
                    className="bg-transparent border-none text-xs font-bold text-slate-700 dark:text-slate-200 outline-none pr-1 cursor-pointer"
                  >
                    <option value="Tất cả">Tất cả chủ đề</option>
                    <option value="Toán">Toán học</option>
                    <option value="Tiếng Việt">Tiếng Việt</option>
                    <option value="Tiếng Anh">Tiếng Anh</option>
                    <option value="Trắc nghiệm">Trắc nghiệm</option>
                    <option value="Khác">Tổng hợp / Khác</option>
                  </select>
                </div>
              </div>

              {/* Add game button */}
              <button
                type="button"
                onClick={() => {
                  setIsAddingGame(!isAddingGame);
                  setEditingGameId(null);
                  setGameForm({ title: "", description: "", category: "Trắc nghiệm", url: "" });
                }}
                className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition active:scale-95 shadow-sm whitespace-nowrap shrink-0 cursor-pointer animate-fadeIn"
              >
                <Plus className="w-4 h-4" />
                Thêm liên kết mới
              </button>
            </div>

            {/* Expandable Add/Edit Game Form */}
            {isAddingGame && (
              <form onSubmit={handleSaveGame} className="p-5 bg-teal-50/45 dark:bg-slate-850/45 border border-teal-100 dark:border-teal-950/30 rounded-2xl space-y-4 animate-fadeIn">
                <div className="flex items-center justify-between border-b border-teal-100/50 dark:border-slate-800/40 pb-2">
                  <h4 className="text-xs font-black text-teal-850 dark:text-teal-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Gamepad2 className="w-4 h-4 text-teal-600" />
                    {editingGameId ? "Cập nhật liên kết trò chơi" : "Thêm liên kết trò chơi mới"}
                  </h4>
                  <button
                    type="button"
                    onClick={() => setIsAddingGame(false)}
                    className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Title */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 block">Tên trò chơi / Nền tảng:</label>
                    <input
                      type="text"
                      required
                      placeholder="Ví dụ: Quizizz, Trạng Nguyên Tiếng Việt, Kahoot..."
                      value={gameForm.title}
                      onChange={(e) => setGameForm({ ...gameForm, title: e.target.value })}
                      className="w-full text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-teal-500 rounded-lg px-3 py-2 outline-none text-slate-800 dark:text-white"
                    />
                  </div>

                  {/* URL */}
                  <div className="space-y-1 md:col-span-2">
                    <label className="text-[10px] font-bold text-slate-500 block">Đường liên kết (URL):</label>
                    <input
                      type="text"
                      required
                      placeholder="Ví dụ: https://quizizz.com hoặc quizizz.com"
                      value={gameForm.url}
                      onChange={(e) => setGameForm({ ...gameForm, url: e.target.value })}
                      className="w-full text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-teal-500 rounded-lg px-3 py-2 outline-none text-slate-800 dark:text-white font-mono"
                    />
                  </div>

                  {/* Category */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 block">Môn học / Thể loại:</label>
                    <select
                      value={gameForm.category}
                      onChange={(e) => setGameForm({ ...gameForm, category: e.target.value as any })}
                      className="w-full text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-teal-500 rounded-lg px-2.5 py-2 outline-none text-slate-800 dark:text-white font-bold"
                    >
                      <option value="Trắc nghiệm">Trắc nghiệm / Tương tác</option>
                      <option value="Toán">Toán học</option>
                      <option value="Tiếng Việt">Tiếng Việt</option>
                      <option value="Tiếng Anh">Tiếng Anh</option>
                      <option value="Khác">Tổng hợp / Khác</option>
                    </select>
                  </div>

                  {/* Description */}
                  <div className="space-y-1 md:col-span-2">
                    <label className="text-[10px] font-bold text-slate-500 block">Mô tả ngắn gọn:</label>
                    <input
                      type="text"
                      placeholder="Ví dụ: Ôn tập kiến thức, thi đua trắc nghiệm hấp dẫn cho học sinh..."
                      value={gameForm.description}
                      onChange={(e) => setGameForm({ ...gameForm, description: e.target.value })}
                      className="w-full text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-teal-500 rounded-lg px-3 py-2 outline-none text-slate-800 dark:text-white"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setIsAddingGame(false)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl transition"
                  >
                    Hủy bỏ
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition active:scale-95 shadow-sm"
                  >
                    <Save className="w-4 h-4" />
                    {editingGameId ? "Lưu thay đổi" : "Lưu liên kết"}
                  </button>
                </div>
              </form>
            )}

            {/* List of games in responsive grid */}
            {(() => {
              const filtered = games.filter(g => {
                const matchesSearch = g.title.toLowerCase().includes(gameSearchQuery.toLowerCase()) || 
                  g.description.toLowerCase().includes(gameSearchQuery.toLowerCase());
                const matchesCat = gameCategoryFilter === "Tất cả" || g.category === gameCategoryFilter;
                return matchesSearch && matchesCat;
              });

              if (filtered.length === 0) {
                return (
                  <div className="p-12 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl bg-slate-50/30">
                    <Gamepad2 className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                    <p className="text-xs font-bold text-slate-500">Không tìm thấy trò chơi nào phù hợp bộ lọc.</p>
                    <p className="text-[11px] text-slate-400 mt-1">Cô Nhiên hãy thử thêm một liên kết học tập mới!</p>
                  </div>
                );
              }

              return (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4.5">
                  {filtered.map((game) => {
                    // Category color config
                    const badgeStyles = {
                      "Toán": "bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-350 border-blue-150 dark:border-blue-900/40",
                      "Tiếng Việt": "bg-pink-50 text-pink-700 dark:bg-pink-950/30 dark:text-pink-350 border-pink-150 dark:border-pink-900/40",
                      "Tiếng Anh": "bg-purple-50 text-purple-700 dark:bg-purple-950/30 dark:text-purple-350 border-purple-150 dark:border-purple-900/40",
                      "Trắc nghiệm": "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-350 border-emerald-150 dark:border-emerald-900/40",
                      "Khác": "bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-350 border-amber-150 dark:border-amber-900/40"
                    }[game.category || "Khác"];

                    return (
                      <div
                        key={game.id}
                        className="flex flex-col justify-between p-5 bg-slate-50/40 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-2xl hover:shadow-md hover:border-teal-200 dark:hover:border-teal-900/40 transition-all duration-200 group relative"
                      >
                        <div className="space-y-2.5 text-left">
                          {/* Header section with badge & Actions */}
                          <div className="flex items-center justify-between">
                            <span className={`px-2.5 py-0.5 rounded-lg text-[10px] font-black border uppercase tracking-wider ${badgeStyles}`}>
                              {game.category === "Khác" ? "💡 Tổng hợp" : game.category}
                            </span>
                            
                            {/* Action icons */}
                            <div className="flex items-center gap-1 opacity-50 group-hover:opacity-100 transition duration-150">
                              <button
                                type="button"
                                onClick={() => handleStartEditGame(game)}
                                className="p-1 text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/80 transition cursor-pointer"
                                title="Sửa"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteGame(game.id)}
                                className="p-1 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/80 transition cursor-pointer"
                                title="Xóa"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {/* Game Details */}
                          <div>
                            <h5 className="font-bold text-slate-850 dark:text-white text-sm tracking-tight group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
                              {game.title}
                            </h5>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed line-clamp-2 min-h-[32px]">
                              {game.description || <span className="italic text-slate-300">Không có mô tả</span>}
                            </p>
                          </div>

                          {/* Link Preview */}
                          <div className="text-[10px] font-mono text-slate-400 truncate bg-slate-100/50 dark:bg-slate-950 px-2.5 py-1.5 rounded-lg border border-slate-100 dark:border-slate-850">
                            {game.url}
                          </div>
                        </div>

                        {/* Button controls */}
                        <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/70">
                          <a
                            href={game.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 py-1.5 bg-teal-50 hover:bg-teal-100 dark:bg-teal-950/20 dark:hover:bg-teal-900/40 text-teal-750 dark:text-teal-400 font-extrabold text-[11px] rounded-xl flex items-center justify-center gap-1 transition-all"
                          >
                            <span>Mở trò chơi</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                          
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(game.url);
                              alert(`Đã sao chép liên kết trò chơi "${game.title}"!`);
                            }}
                            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-600 dark:text-slate-300 font-bold text-[11px] rounded-xl transition cursor-pointer"
                            title="Sao chép địa chỉ liên kết"
                          >
                            Copy link
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>
        )}

      </div>
    </div>
  );
}

// Sub-component: Group Divider Tool
function GroupDivider({ students }: { students: Student[] }) {
  const [numGroups, setNumGroups] = useState(3);
  const [dividedGroups, setDividedGroups] = useState<string[][]>([]);

  const handleDivideGroups = () => {
    if (students.length === 0) return;
    const shuffled = [...students].sort(() => Math.random() - 0.5);
    const groups: string[][] = Array.from({ length: numGroups }, () => []);

    shuffled.forEach((student, idx) => {
      groups[idx % numGroups].push(student.name);
    });

    setDividedGroups(groups);
  };

  return (
    <div className="p-6 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-2xl space-y-4">
      <div className="text-left">
        <span className="text-[10px] font-black text-teal-600 dark:text-teal-400 bg-teal-500/10 px-2.5 py-1 rounded-xl uppercase tracking-wider">
          Chia nhóm ngẫu nhiên
        </span>
        <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 mt-2.5">
          Tự động phân nhóm học sinh làm bài tập nhóm nhanh
        </h4>
      </div>

      <div className="flex items-center gap-3">
        <label className="text-[11px] font-bold text-slate-500">Số lượng nhóm:</label>
        <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden">
          <button
            onClick={() => setNumGroups(g => Math.max(2, g - 1))}
            className="px-2.5 py-1 bg-white dark:bg-slate-900 text-slate-600 hover:bg-slate-100"
          >
            -
          </button>
          <span className="px-3 py-1 bg-white dark:bg-slate-900 text-xs font-black text-slate-800 dark:text-white">
            {numGroups}
          </span>
          <button
            onClick={() => setNumGroups(g => Math.min(6, g + 1))}
            className="px-2.5 py-1 bg-white dark:bg-slate-900 text-slate-600 hover:bg-slate-100"
          >
            +
          </button>
        </div>
      </div>

      <button
        onClick={handleDivideGroups}
        className="w-full py-2.5 bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs rounded-xl transition shadow-xs"
      >
        TIẾN HÀNH PHÂN NHÓM NGẪU NHIÊN
      </button>

      {dividedGroups.length > 0 && (
        <div className="space-y-3 pt-2 text-left">
          {dividedGroups.map((group, groupIdx) => (
            <div key={groupIdx} className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-150 dark:border-slate-800">
              <span className="text-[10px] font-bold text-teal-600 block mb-1 uppercase tracking-wide">
                Nhóm {groupIdx + 1} ({group.length} học sinh):
              </span>
              <p className="text-xs font-medium text-slate-700 dark:text-slate-300 leading-relaxed">
                {group.join(", ")}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
