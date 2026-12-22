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

export interface PresetLesson extends Lesson {
  id: string;
  level: LessonLevel;
  title: string;
  audio: string;
}

export const levelLabels: Record<LessonLevel, string> = {
  A1: 'Mới bắt đầu',
  A2: 'Cơ bản',
  B1: 'Trung cấp',
  B2: 'Trung cao cấp',
};

export const lessons: PresetLesson[] = [
  {
    id: 'morning',
    level: 'A1',
    title: 'A1 · Buổi sáng',
    audio: '/english/morning.mp3',
    english: 'I wake up early every morning. I make breakfast and walk to school with my sister.',
    vietnamese: 'Sáng nào tôi cũng dậy sớm. Tôi làm bữa sáng rồi đi bộ tới trường cùng chị gái.',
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
    audio: '/english/family.mp3',
    english: 'My family has four people. I live with my parents and my younger brother. We have dinner together every evening and talk about our day.',
    vietnamese: 'Gia đình tôi có bốn người. Tôi sống với bố mẹ và em trai. Chúng tôi ăn tối cùng nhau mỗi buổi tối và kể cho nhau nghe về một ngày của mình.',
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
    audio: '/english/weather.mp3',
    english: 'Today is sunny and warm. I wear a light shirt and go to the park. The children play near the lake. We all enjoy the beautiful weather.',
    vietnamese: 'Hôm nay trời nắng và ấm. Tôi mặc một chiếc áo mỏng rồi đi đến công viên. Bọn trẻ chơi gần hồ. Tất cả chúng tôi đều thích thời tiết đẹp này.',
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
    audio: '/english/travel.mp3',
    english: 'We bought tickets at the station. Our train arrived late because of the heavy rain.',
    vietnamese: 'Chúng tôi mua vé tại nhà ga. Tàu đến muộn vì trời mưa lớn.',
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
    audio: '/english/shopping.mp3',
    english: 'Last Saturday, I went to the market with my mother. We bought some fresh vegetables and a new shirt. The shop was busy, but the seller was very friendly.',
    vietnamese: 'Thứ Bảy tuần trước, tôi đã đi chợ cùng mẹ. Chúng tôi mua một ít rau tươi và một chiếc áo sơ mi mới. Cửa hàng khá đông nhưng người bán rất thân thiện.',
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
    audio: '/english/food.mp3',
    english: 'My favourite food is noodle soup. I often cook it at home with my sister. We add vegetables and a little lime. It tastes fresh and is easy to make.',
    vietnamese: 'Món ăn yêu thích của tôi là mì nước. Tôi thường nấu nó ở nhà cùng chị gái. Chúng tôi thêm rau và một chút chanh. Món ăn có vị tươi ngon và rất dễ làm.',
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
    audio: '/english/work.mp3',
    english: 'Before the meeting, our team reviewed the latest report. We agreed to change the schedule and finish the project next week.',
    vietnamese: 'Trước cuộc họp, nhóm chúng tôi xem lại báo cáo mới nhất. Chúng tôi thống nhất đổi lịch và hoàn thành dự án vào tuần tới.',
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
    audio: '/english/health.mp3',
    english: 'Regular exercise is important for a healthy life. I try to walk for thirty minutes every day and sleep for eight hours. I also drink enough water and eat more fruit and vegetables.',
    vietnamese: 'Tập thể dục đều đặn rất quan trọng cho một cuộc sống khỏe mạnh. Tôi cố gắng đi bộ ba mươi phút mỗi ngày và ngủ tám tiếng. Tôi cũng uống đủ nước và ăn nhiều trái cây, rau củ.',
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
    audio: '/english/travel-plan.mp3',
    english: 'Planning a trip in advance can save time and money. I compare prices before booking a hotel. I also make a list of places to visit and keep copies of important documents.',
    vietnamese: 'Lập kế hoạch cho một chuyến đi trước có thể tiết kiệm thời gian và tiền bạc. Tôi so sánh giá trước khi đặt phòng khách sạn. Tôi cũng lập danh sách những nơi cần đến và giữ bản sao của những giấy tờ quan trọng.',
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
    audio: '/english/environment.mp3',
    english: 'Many cities are trying to reduce waste and improve public transport. Small changes, such as reusing bags and cycling to work, can make a real difference when millions of people take part.',
    vietnamese: 'Nhiều thành phố đang cố gắng giảm rác thải và cải thiện giao thông công cộng. Những thay đổi nhỏ, như tái sử dụng túi và đi xe đạp đi làm, có thể tạo ra khác biệt thực sự khi hàng triệu người cùng tham gia.',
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
    audio: '/english/technology.mp3',
    english: 'Technology has changed the way we learn and communicate. Online courses allow people to study at their own pace, while video calls connect friends across the world. However, it is important to balance screen time with real-life experiences.',
    vietnamese: 'Công nghệ đã thay đổi cách chúng ta học tập và giao tiếp. Các khóa học trực tuyến cho phép mọi người học theo tốc độ của riêng mình, trong khi cuộc gọi video kết nối bạn bè trên khắp thế giới. Tuy nhiên, điều quan trọng là phải cân bằng thời gian dùng màn hình với những trải nghiệm thực tế.',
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
    audio: '/english/communication.mp3',
    english: 'Effective communication requires more than speaking clearly. Good listeners pay attention to both words and body language. They ask questions when something is unclear and respond respectfully, even when they disagree.',
    vietnamese: 'Giao tiếp hiệu quả đòi hỏi nhiều hơn việc nói rõ ràng. Người lắng nghe tốt chú ý đến cả lời nói lẫn ngôn ngữ cơ thể. Họ đặt câu hỏi khi có điều gì chưa rõ và phản hồi một cách tôn trọng, ngay cả khi không đồng ý.',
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
