import { sentenceBank, type Sentence } from './sentenceBank';

export interface Word {
  term: string;
  meaning: string;
}

export interface Lesson {
  english: string;
  vietnamese: string;
  words: Word[];
}

export type LessonLevel = 'A1' | 'A2' | 'B1' | 'B2';

export interface PresetLesson {
  id: string;
  level: LessonLevel;
  title: string;
  words: Word[];
  sentences: Sentence[];
}

export const levelLabels: Record<LessonLevel, string> = {
  A1: 'Mới bắt đầu',
  A2: 'Cơ bản',
  B1: 'Trung cấp',
  B2: 'Trung cao cấp',
};

const lessonDefinitions: Array<Omit<PresetLesson, 'sentences'>> = [
  {
    id: 'morning',
    level: 'A1',
    title: 'A1 · Buổi sáng',
    words: [
      { term: 'wake up', meaning: 'thức dậy' },
      { term: 'early', meaning: 'sớm' },
      { term: 'morning', meaning: 'buổi sáng' },
      { term: 'breakfast', meaning: 'bữa sáng' },
      { term: 'walk', meaning: 'đi bộ' },
      { term: 'school', meaning: 'trường học' },
      { term: 'sister', meaning: 'chị hoặc em gái' },
    ],
  },
  {
    id: 'family',
    level: 'A1',
    title: 'A1 · Gia đình',
    words: [
      { term: 'family', meaning: 'gia đình' },
      { term: 'parents', meaning: 'bố mẹ' },
      { term: 'younger brother', meaning: 'em trai' },
      { term: 'dinner', meaning: 'bữa tối' },
      { term: 'together', meaning: 'cùng nhau' },
      { term: 'every evening', meaning: 'mỗi buổi tối' },
      { term: 'talk about', meaning: 'nói về' },
    ],
  },
  {
    id: 'weather',
    level: 'A1',
    title: 'A1 · Thời tiết',
    words: [
      { term: 'sunny', meaning: 'có nắng' },
      { term: 'warm', meaning: 'ấm áp' },
      { term: 'wear', meaning: 'mặc' },
      { term: 'park', meaning: 'công viên' },
      { term: 'children', meaning: 'trẻ em' },
      { term: 'lake', meaning: 'hồ nước' },
      { term: 'weather', meaning: 'thời tiết' },
      { term: 'beautiful', meaning: 'đẹp' },
    ],
  },
  {
    id: 'travel',
    level: 'A2',
    title: 'A2 · Đi tàu',
    words: [
      { term: 'bought', meaning: 'đã mua' },
      { term: 'tickets', meaning: 'vé' },
      { term: 'station', meaning: 'nhà ga' },
      { term: 'train', meaning: 'tàu hỏa' },
      { term: 'arrived', meaning: 'đã đến' },
      { term: 'late', meaning: 'muộn' },
      { term: 'heavy rain', meaning: 'mưa lớn' },
    ],
  },
  {
    id: 'shopping',
    level: 'A2',
    title: 'A2 · Mua sắm',
    words: [
      { term: 'last Saturday', meaning: 'thứ Bảy tuần trước' },
      { term: 'market', meaning: 'khu chợ' },
      { term: 'bought', meaning: 'đã mua' },
      { term: 'fresh vegetables', meaning: 'rau tươi' },
      { term: 'new shirt', meaning: 'áo sơ mi mới' },
      { term: 'busy', meaning: 'đông đúc' },
      { term: 'seller', meaning: 'người bán hàng' },
      { term: 'friendly', meaning: 'thân thiện' },
    ],
  },
  {
    id: 'food',
    level: 'A2',
    title: 'A2 · Món ăn',
    words: [
      { term: 'favourite', meaning: 'yêu thích' },
      { term: 'noodle soup', meaning: 'món mì nước' },
      { term: 'often', meaning: 'thường xuyên' },
      { term: 'cook', meaning: 'nấu ăn' },
      { term: 'add', meaning: 'thêm vào' },
      { term: 'lime', meaning: 'quả chanh' },
      { term: 'fresh', meaning: 'tươi ngon' },
      { term: 'easy', meaning: 'dễ dàng' },
    ],
  },
  {
    id: 'work',
    level: 'B1',
    title: 'B1 · Công việc',
    words: [
      { term: 'meeting', meaning: 'cuộc họp' },
      { term: 'reviewed', meaning: 'đã xem lại' },
      { term: 'latest', meaning: 'mới nhất' },
      { term: 'report', meaning: 'báo cáo' },
      { term: 'agreed', meaning: 'đã đồng ý' },
      { term: 'schedule', meaning: 'lịch trình' },
      { term: 'project', meaning: 'dự án' },
    ],
  },
  {
    id: 'health',
    level: 'B1',
    title: 'B1 · Sức khỏe',
    words: [
      { term: 'regular exercise', meaning: 'tập thể dục đều đặn' },
      { term: 'important', meaning: 'quan trọng' },
      { term: 'healthy', meaning: 'khỏe mạnh' },
      { term: 'try', meaning: 'cố gắng' },
      { term: 'thirty minutes', meaning: 'ba mươi phút' },
      { term: 'enough water', meaning: 'đủ nước' },
      { term: 'fruit', meaning: 'trái cây' },
      { term: 'vegetables', meaning: 'rau củ' },
    ],
  },
  {
    id: 'travel-plan',
    level: 'B1',
    title: 'B1 · Lên kế hoạch du lịch',
    words: [
      { term: 'planning', meaning: 'lập kế hoạch' },
      { term: 'in advance', meaning: 'trước' },
      { term: 'save time', meaning: 'tiết kiệm thời gian' },
      { term: 'compare', meaning: 'so sánh' },
      { term: 'prices', meaning: 'giá cả' },
      { term: 'booking', meaning: 'đặt chỗ' },
      { term: 'hotel', meaning: 'khách sạn' },
      { term: 'places to visit', meaning: 'địa điểm tham quan' },
      { term: 'important documents', meaning: 'giấy tờ quan trọng' },
    ],
  },
  {
    id: 'environment',
    level: 'B2',
    title: 'B2 · Môi trường',
    words: [
      { term: 'cities', meaning: 'các thành phố' },
      { term: 'trying', meaning: 'đang cố gắng' },
      { term: 'reduce', meaning: 'giảm bớt' },
      { term: 'waste', meaning: 'rác thải' },
      { term: 'improve', meaning: 'cải thiện' },
      { term: 'public transport', meaning: 'giao thông công cộng' },
      { term: 'reusing', meaning: 'việc tái sử dụng' },
      { term: 'cycling', meaning: 'việc đi xe đạp' },
      { term: 'take part', meaning: 'tham gia' },
    ],
  },
  {
    id: 'technology',
    level: 'B2',
    title: 'B2 · Công nghệ',
    words: [
      { term: 'technology', meaning: 'công nghệ' },
      { term: 'communicate', meaning: 'giao tiếp' },
      { term: 'online courses', meaning: 'khóa học trực tuyến' },
      { term: 'at their own pace', meaning: 'theo tốc độ của riêng họ' },
      { term: 'video calls', meaning: 'cuộc gọi video' },
      { term: 'connect', meaning: 'kết nối' },
      { term: 'balance', meaning: 'cân bằng' },
      { term: 'screen time', meaning: 'thời gian dùng màn hình' },
    ],
  },
  {
    id: 'communication',
    level: 'B2',
    title: 'B2 · Giao tiếp',
    words: [
      { term: 'effective', meaning: 'hiệu quả' },
      { term: 'communication', meaning: 'giao tiếp' },
      { term: 'requires', meaning: 'đòi hỏi' },
      { term: 'clearly', meaning: 'rõ ràng' },
      { term: 'listeners', meaning: 'người lắng nghe' },
      { term: 'pay attention', meaning: 'chú ý' },
      { term: 'body language', meaning: 'ngôn ngữ cơ thể' },
      { term: 'unclear', meaning: 'chưa rõ' },
      { term: 'respectfully', meaning: 'một cách tôn trọng' },
      { term: 'disagree', meaning: 'không đồng ý' },
    ],
  },
];

export const lessons: PresetLesson[] = lessonDefinitions.map((lesson) => ({
  ...lesson,
  sentences: sentenceBank[lesson.id] ?? [],
}));
