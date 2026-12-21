export interface Word {
  term: string;
  meaning: string;
}

export interface Lesson {
  english: string;
  vietnamese: string;
  words: Word[];
}

export const lessons = [
  {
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
];
