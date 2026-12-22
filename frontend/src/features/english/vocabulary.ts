import { lessons, type Word } from './lessons';

// Kho từ vựng dùng cho trò chơi "Chọn nghĩa đúng". Ngoài từ vựng của 12 bài đọc,
// danh sách dưới đây bổ sung thêm các từ thông dụng theo bốn trình độ để mỗi lượt chơi
// có thể bốc ngẫu nhiên một bộ câu hỏi và phương án khác nhau.
const extraVocabulary: Word[] = [
  // A1 · Đời sống cơ bản
  { term: 'hello', meaning: 'xin chào' },
  { term: 'goodbye', meaning: 'tạm biệt' },
  { term: 'friend', meaning: 'bạn bè' },
  { term: 'teacher', meaning: 'giáo viên' },
  { term: 'student', meaning: 'học sinh' },
  { term: 'book', meaning: 'quyển sách' },
  { term: 'water', meaning: 'nước' },
  { term: 'house', meaning: 'ngôi nhà' },
  { term: 'room', meaning: 'căn phòng' },
  { term: 'kitchen', meaning: 'nhà bếp' },
  { term: 'door', meaning: 'cánh cửa' },
  { term: 'window', meaning: 'cửa sổ' },
  { term: 'table', meaning: 'cái bàn' },
  { term: 'chair', meaning: 'cái ghế' },
  { term: 'happy', meaning: 'vui vẻ' },
  { term: 'tired', meaning: 'mệt mỏi' },
  { term: 'hungry', meaning: 'đói bụng' },
  { term: 'drink', meaning: 'uống' },
  { term: 'eat', meaning: 'ăn' },
  { term: 'sleep', meaning: 'ngủ' },

  // A2 · Du lịch và đời sống
  { term: 'travel', meaning: 'du lịch' },
  { term: 'trip', meaning: 'chuyến đi' },
  { term: 'airport', meaning: 'sân bay' },
  { term: 'passport', meaning: 'hộ chiếu' },
  { term: 'luggage', meaning: 'hành lý' },
  { term: 'journey', meaning: 'hành trình' },
  { term: 'map', meaning: 'bản đồ' },
  { term: 'umbrella', meaning: 'cái ô' },
  { term: 'clothes', meaning: 'quần áo' },
  { term: 'shoes', meaning: 'giày' },
  { term: 'doctor', meaning: 'bác sĩ' },
  { term: 'hospital', meaning: 'bệnh viện' },
  { term: 'medicine', meaning: 'thuốc' },
  { term: 'appointment', meaning: 'cuộc hẹn' },
  { term: 'repair', meaning: 'sửa chữa' },
  { term: 'broken', meaning: 'bị hỏng' },
  { term: 'clean', meaning: 'sạch sẽ' },
  { term: 'dirty', meaning: 'bẩn' },
  { term: 'quiet', meaning: 'yên tĩnh' },
  { term: 'noisy', meaning: 'ồn ào' },

  // B1 · Học tập và công việc
  { term: 'environment', meaning: 'môi trường' },
  { term: 'pollution', meaning: 'sự ô nhiễm' },
  { term: 'energy', meaning: 'năng lượng' },
  { term: 'recycle', meaning: 'tái chế' },
  { term: 'experience', meaning: 'kinh nghiệm' },
  { term: 'skill', meaning: 'kỹ năng' },
  { term: 'interview', meaning: 'cuộc phỏng vấn' },
  { term: 'colleague', meaning: 'đồng nghiệp' },
  { term: 'manager', meaning: 'người quản lý' },
  { term: 'deadline', meaning: 'hạn chót' },
  { term: 'responsibility', meaning: 'trách nhiệm' },
  { term: 'opportunity', meaning: 'cơ hội' },
  { term: 'challenge', meaning: 'thách thức' },
  { term: 'solution', meaning: 'giải pháp' },
  { term: 'achieve', meaning: 'đạt được' },
  { term: 'develop', meaning: 'phát triển' },
  { term: 'support', meaning: 'hỗ trợ' },
  { term: 'suggest', meaning: 'đề xuất' },
  { term: 'explain', meaning: 'giải thích' },
  { term: 'prepare', meaning: 'chuẩn bị' },

  // B2 · Xã hội và tư duy
  { term: 'influence', meaning: 'ảnh hưởng' },
  { term: 'consequence', meaning: 'hậu quả' },
  { term: 'benefit', meaning: 'lợi ích' },
  { term: 'disadvantage', meaning: 'nhược điểm' },
  { term: 'evidence', meaning: 'bằng chứng' },
  { term: 'research', meaning: 'nghiên cứu' },
  { term: 'analyse', meaning: 'phân tích' },
  { term: 'evaluate', meaning: 'đánh giá' },
  { term: 'perspective', meaning: 'góc nhìn' },
  { term: 'attitude', meaning: 'thái độ' },
  { term: 'behaviour', meaning: 'hành vi' },
  { term: 'community', meaning: 'cộng đồng' },
  { term: 'society', meaning: 'xã hội' },
  { term: 'government', meaning: 'chính phủ' },
  { term: 'policy', meaning: 'chính sách' },
  { term: 'economy', meaning: 'nền kinh tế' },
  { term: 'sustainable', meaning: 'bền vững' },
  { term: 'resource', meaning: 'nguồn lực' },
  { term: 'contribute', meaning: 'đóng góp' },
  { term: 'privacy', meaning: 'quyền riêng tư' },
];

function dedupeByTerm(words: Word[]): Word[] {
  const seen = new Set<string>();
  return words.filter((word) => {
    const key = word.term.trim().toLowerCase();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export const vocabularyBank: Word[] = dedupeByTerm([
  ...lessons.flatMap((lesson) => lesson.words),
  ...extraVocabulary,
]);
