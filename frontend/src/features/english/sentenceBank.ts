// Bộ câu luyện tập sẵn có: 50 câu cho mỗi chủ đề, kèm bản dịch và audio.
// Mỗi câu có audio riêng để phần nghe chép chính tả đổi câu mà không đổi chủ đề.

export interface Sentence {
  english: string;
  vietnamese: string;
  audio: string;
}

export const sentenceBank: Record<string, Sentence[]> = {
  "morning": [
    {
      "english": "I wake up at six o'clock every morning.",
      "vietnamese": "Tôi thức dậy lúc 6 giờ mỗi sáng.",
      "audio": "/english/sentences/morning/01.mp3"
    },
    {
      "english": "I wake up at six fifteen every morning.",
      "vietnamese": "Tôi thức dậy lúc 6 giờ 15 mỗi sáng.",
      "audio": "/english/sentences/morning/02.mp3"
    },
    {
      "english": "I wake up at six thirty every morning.",
      "vietnamese": "Tôi thức dậy lúc 6 giờ 30 mỗi sáng.",
      "audio": "/english/sentences/morning/03.mp3"
    },
    {
      "english": "I wake up at seven o'clock every morning.",
      "vietnamese": "Tôi thức dậy lúc 7 giờ mỗi sáng.",
      "audio": "/english/sentences/morning/04.mp3"
    },
    {
      "english": "I wake up at seven fifteen every morning.",
      "vietnamese": "Tôi thức dậy lúc 7 giờ 15 mỗi sáng.",
      "audio": "/english/sentences/morning/05.mp3"
    },
    {
      "english": "I wash my face before breakfast.",
      "vietnamese": "Tôi rửa mặt trước bữa sáng.",
      "audio": "/english/sentences/morning/06.mp3"
    },
    {
      "english": "I brush my teeth before breakfast.",
      "vietnamese": "Tôi đánh răng trước bữa sáng.",
      "audio": "/english/sentences/morning/07.mp3"
    },
    {
      "english": "I get dressed before breakfast.",
      "vietnamese": "Tôi thay quần áo trước bữa sáng.",
      "audio": "/english/sentences/morning/08.mp3"
    },
    {
      "english": "I make my bed before breakfast.",
      "vietnamese": "Tôi dọn giường trước bữa sáng.",
      "audio": "/english/sentences/morning/09.mp3"
    },
    {
      "english": "I open the window before breakfast.",
      "vietnamese": "Tôi mở cửa sổ trước bữa sáng.",
      "audio": "/english/sentences/morning/10.mp3"
    },
    {
      "english": "For breakfast, I have bread and eggs.",
      "vietnamese": "Bữa sáng, tôi ăn bánh mì và trứng.",
      "audio": "/english/sentences/morning/11.mp3"
    },
    {
      "english": "For breakfast, I have rice and chicken.",
      "vietnamese": "Bữa sáng, tôi ăn cơm và thịt gà.",
      "audio": "/english/sentences/morning/12.mp3"
    },
    {
      "english": "For breakfast, I have noodles.",
      "vietnamese": "Bữa sáng, tôi ăn mì.",
      "audio": "/english/sentences/morning/13.mp3"
    },
    {
      "english": "For breakfast, I have fruit and yogurt.",
      "vietnamese": "Bữa sáng, tôi ăn trái cây và sữa chua.",
      "audio": "/english/sentences/morning/14.mp3"
    },
    {
      "english": "For breakfast, I have a sandwich.",
      "vietnamese": "Bữa sáng, tôi ăn bánh sandwich.",
      "audio": "/english/sentences/morning/15.mp3"
    },
    {
      "english": "I walk to school with my sister.",
      "vietnamese": "Tôi đi bộ đến trường cùng chị gái tôi.",
      "audio": "/english/sentences/morning/16.mp3"
    },
    {
      "english": "I walk to school with my brother.",
      "vietnamese": "Tôi đi bộ đến trường cùng em trai tôi.",
      "audio": "/english/sentences/morning/17.mp3"
    },
    {
      "english": "I walk to school with my friend Lan.",
      "vietnamese": "Tôi đi bộ đến trường cùng bạn Lan.",
      "audio": "/english/sentences/morning/18.mp3"
    },
    {
      "english": "I walk to school with my neighbour.",
      "vietnamese": "Tôi đi bộ đến trường cùng hàng xóm của tôi.",
      "audio": "/english/sentences/morning/19.mp3"
    },
    {
      "english": "I walk to school with my mother.",
      "vietnamese": "Tôi đi bộ đến trường cùng mẹ tôi.",
      "audio": "/english/sentences/morning/20.mp3"
    },
    {
      "english": "The morning weather is cool.",
      "vietnamese": "Thời tiết buổi sáng mát mẻ.",
      "audio": "/english/sentences/morning/21.mp3"
    },
    {
      "english": "The morning weather is warm.",
      "vietnamese": "Thời tiết buổi sáng ấm áp.",
      "audio": "/english/sentences/morning/22.mp3"
    },
    {
      "english": "The morning weather is sunny.",
      "vietnamese": "Thời tiết buổi sáng nắng.",
      "audio": "/english/sentences/morning/23.mp3"
    },
    {
      "english": "The morning weather is windy.",
      "vietnamese": "Thời tiết buổi sáng có gió.",
      "audio": "/english/sentences/morning/24.mp3"
    },
    {
      "english": "The morning weather is fresh.",
      "vietnamese": "Thời tiết buổi sáng mát lành.",
      "audio": "/english/sentences/morning/25.mp3"
    },
    {
      "english": "I leave home at six forty-five.",
      "vietnamese": "Tôi rời nhà lúc 6 giờ 45.",
      "audio": "/english/sentences/morning/26.mp3"
    },
    {
      "english": "I leave home at seven o'clock.",
      "vietnamese": "Tôi rời nhà lúc 7 giờ.",
      "audio": "/english/sentences/morning/27.mp3"
    },
    {
      "english": "I leave home at seven fifteen.",
      "vietnamese": "Tôi rời nhà lúc 7 giờ 15.",
      "audio": "/english/sentences/morning/28.mp3"
    },
    {
      "english": "I leave home at seven thirty.",
      "vietnamese": "Tôi rời nhà lúc 7 giờ 30.",
      "audio": "/english/sentences/morning/29.mp3"
    },
    {
      "english": "I leave home at seven forty.",
      "vietnamese": "Tôi rời nhà lúc 7 giờ 40.",
      "audio": "/english/sentences/morning/30.mp3"
    },
    {
      "english": "My first class starts at seven thirty.",
      "vietnamese": "Tiết học đầu tiên của tôi bắt đầu lúc 7 giờ 30.",
      "audio": "/english/sentences/morning/31.mp3"
    },
    {
      "english": "My first class starts at seven forty-five.",
      "vietnamese": "Tiết học đầu tiên của tôi bắt đầu lúc 7 giờ 45.",
      "audio": "/english/sentences/morning/32.mp3"
    },
    {
      "english": "My first class starts at eight o'clock.",
      "vietnamese": "Tiết học đầu tiên của tôi bắt đầu lúc 8 giờ.",
      "audio": "/english/sentences/morning/33.mp3"
    },
    {
      "english": "My first class starts at eight fifteen.",
      "vietnamese": "Tiết học đầu tiên của tôi bắt đầu lúc 8 giờ 15.",
      "audio": "/english/sentences/morning/34.mp3"
    },
    {
      "english": "My first class starts at eight thirty.",
      "vietnamese": "Tiết học đầu tiên của tôi bắt đầu lúc 8 giờ 30.",
      "audio": "/english/sentences/morning/35.mp3"
    },
    {
      "english": "I feel energetic in the morning.",
      "vietnamese": "Tôi cảm thấy tràn đầy năng lượng vào buổi sáng.",
      "audio": "/english/sentences/morning/36.mp3"
    },
    {
      "english": "I feel sleepy in the morning.",
      "vietnamese": "Tôi cảm thấy buồn ngủ vào buổi sáng.",
      "audio": "/english/sentences/morning/37.mp3"
    },
    {
      "english": "I feel happy in the morning.",
      "vietnamese": "Tôi cảm thấy vui vẻ vào buổi sáng.",
      "audio": "/english/sentences/morning/38.mp3"
    },
    {
      "english": "I feel relaxed in the morning.",
      "vietnamese": "Tôi cảm thấy thư giãn vào buổi sáng.",
      "audio": "/english/sentences/morning/39.mp3"
    },
    {
      "english": "I feel hungry in the morning.",
      "vietnamese": "Tôi cảm thấy đói bụng vào buổi sáng.",
      "audio": "/english/sentences/morning/40.mp3"
    },
    {
      "english": "Before I leave, I turn off the lights.",
      "vietnamese": "Trước khi ra khỏi nhà, tôi tắt đèn.",
      "audio": "/english/sentences/morning/41.mp3"
    },
    {
      "english": "Before I leave, I check my bag.",
      "vietnamese": "Trước khi ra khỏi nhà, tôi kiểm tra cặp sách.",
      "audio": "/english/sentences/morning/42.mp3"
    },
    {
      "english": "Before I leave, I say goodbye to my family.",
      "vietnamese": "Trước khi ra khỏi nhà, tôi chào tạm biệt gia đình.",
      "audio": "/english/sentences/morning/43.mp3"
    },
    {
      "english": "Before I leave, I close the door.",
      "vietnamese": "Trước khi ra khỏi nhà, tôi đóng cửa.",
      "audio": "/english/sentences/morning/44.mp3"
    },
    {
      "english": "Before I leave, I feed the cat.",
      "vietnamese": "Trước khi ra khỏi nhà, tôi cho mèo ăn.",
      "audio": "/english/sentences/morning/45.mp3"
    },
    {
      "english": "I usually read a few pages in the morning.",
      "vietnamese": "Tôi thường đọc vài trang sách vào buổi sáng.",
      "audio": "/english/sentences/morning/46.mp3"
    },
    {
      "english": "I usually listen to music in the morning.",
      "vietnamese": "Tôi thường nghe nhạc vào buổi sáng.",
      "audio": "/english/sentences/morning/47.mp3"
    },
    {
      "english": "I usually drink a glass of water in the morning.",
      "vietnamese": "Tôi thường uống một cốc nước vào buổi sáng.",
      "audio": "/english/sentences/morning/48.mp3"
    },
    {
      "english": "I usually tidy my room in the morning.",
      "vietnamese": "Tôi thường dọn phòng vào buổi sáng.",
      "audio": "/english/sentences/morning/49.mp3"
    },
    {
      "english": "I usually plan my day in the morning.",
      "vietnamese": "Tôi thường lên kế hoạch cho ngày mới vào buổi sáng.",
      "audio": "/english/sentences/morning/50.mp3"
    }
  ],
  "family": [
    {
      "english": "There are four people in my family.",
      "vietnamese": "Gia đình tôi có bốn người.",
      "audio": "/english/sentences/family/01.mp3"
    },
    {
      "english": "There are five people in my family.",
      "vietnamese": "Gia đình tôi có năm người.",
      "audio": "/english/sentences/family/02.mp3"
    },
    {
      "english": "There are six people in my family.",
      "vietnamese": "Gia đình tôi có sáu người.",
      "audio": "/english/sentences/family/03.mp3"
    },
    {
      "english": "There are seven people in my family.",
      "vietnamese": "Gia đình tôi có bảy người.",
      "audio": "/english/sentences/family/04.mp3"
    },
    {
      "english": "There are eight people in my family.",
      "vietnamese": "Gia đình tôi có tám người.",
      "audio": "/english/sentences/family/05.mp3"
    },
    {
      "english": "I live with my parents.",
      "vietnamese": "Tôi sống cùng bố mẹ tôi.",
      "audio": "/english/sentences/family/06.mp3"
    },
    {
      "english": "I live with my grandparents.",
      "vietnamese": "Tôi sống cùng ông bà tôi.",
      "audio": "/english/sentences/family/07.mp3"
    },
    {
      "english": "I live with my uncle and aunt.",
      "vietnamese": "Tôi sống cùng chú và thím tôi.",
      "audio": "/english/sentences/family/08.mp3"
    },
    {
      "english": "I live with my older sister.",
      "vietnamese": "Tôi sống cùng chị gái tôi.",
      "audio": "/english/sentences/family/09.mp3"
    },
    {
      "english": "I live with my younger brother.",
      "vietnamese": "Tôi sống cùng em trai tôi.",
      "audio": "/english/sentences/family/10.mp3"
    },
    {
      "english": "My mother cooks dinner every evening.",
      "vietnamese": "Mẹ tôi nấu bữa tối mỗi buổi tối.",
      "audio": "/english/sentences/family/11.mp3"
    },
    {
      "english": "My mother reads a book every evening.",
      "vietnamese": "Mẹ tôi đọc sách mỗi buổi tối.",
      "audio": "/english/sentences/family/12.mp3"
    },
    {
      "english": "My mother waters the plants every evening.",
      "vietnamese": "Mẹ tôi tưới cây mỗi buổi tối.",
      "audio": "/english/sentences/family/13.mp3"
    },
    {
      "english": "My mother watches the news every evening.",
      "vietnamese": "Mẹ tôi xem thời sự mỗi buổi tối.",
      "audio": "/english/sentences/family/14.mp3"
    },
    {
      "english": "My mother tells us stories every evening.",
      "vietnamese": "Mẹ tôi kể chuyện cho chúng tôi mỗi buổi tối.",
      "audio": "/english/sentences/family/15.mp3"
    },
    {
      "english": "My father washes the car on Sundays.",
      "vietnamese": "Bố tôi rửa xe vào Chủ nhật.",
      "audio": "/english/sentences/family/16.mp3"
    },
    {
      "english": "My father fixes things in the house on Sundays.",
      "vietnamese": "Bố tôi sửa đồ trong nhà vào Chủ nhật.",
      "audio": "/english/sentences/family/17.mp3"
    },
    {
      "english": "My father visits my grandparents on Sundays.",
      "vietnamese": "Bố tôi thăm ông bà vào Chủ nhật.",
      "audio": "/english/sentences/family/18.mp3"
    },
    {
      "english": "My father watches football on Sundays.",
      "vietnamese": "Bố tôi xem bóng đá vào Chủ nhật.",
      "audio": "/english/sentences/family/19.mp3"
    },
    {
      "english": "My father takes us to the park on Sundays.",
      "vietnamese": "Bố tôi đưa chúng tôi đến công viên vào Chủ nhật.",
      "audio": "/english/sentences/family/20.mp3"
    },
    {
      "english": "My sister is kind.",
      "vietnamese": "Chị gái tôi tốt bụng.",
      "audio": "/english/sentences/family/21.mp3"
    },
    {
      "english": "My sister is funny.",
      "vietnamese": "Chị gái tôi hài hước.",
      "audio": "/english/sentences/family/22.mp3"
    },
    {
      "english": "My sister is hard-working.",
      "vietnamese": "Chị gái tôi chăm chỉ.",
      "audio": "/english/sentences/family/23.mp3"
    },
    {
      "english": "My sister is quiet.",
      "vietnamese": "Chị gái tôi ít nói.",
      "audio": "/english/sentences/family/24.mp3"
    },
    {
      "english": "My sister is clever.",
      "vietnamese": "Chị gái tôi thông minh.",
      "audio": "/english/sentences/family/25.mp3"
    },
    {
      "english": "We have dinner at six thirty.",
      "vietnamese": "Chúng tôi ăn tối lúc 6 giờ 30.",
      "audio": "/english/sentences/family/26.mp3"
    },
    {
      "english": "We have dinner at six forty-five.",
      "vietnamese": "Chúng tôi ăn tối lúc 6 giờ 45.",
      "audio": "/english/sentences/family/27.mp3"
    },
    {
      "english": "We have dinner at seven o'clock.",
      "vietnamese": "Chúng tôi ăn tối lúc 7 giờ.",
      "audio": "/english/sentences/family/28.mp3"
    },
    {
      "english": "We have dinner at seven fifteen.",
      "vietnamese": "Chúng tôi ăn tối lúc 7 giờ 15.",
      "audio": "/english/sentences/family/29.mp3"
    },
    {
      "english": "We have dinner at seven thirty.",
      "vietnamese": "Chúng tôi ăn tối lúc 7 giờ 30.",
      "audio": "/english/sentences/family/30.mp3"
    },
    {
      "english": "After dinner, we wash the dishes together.",
      "vietnamese": "Sau bữa tối, chúng tôi rửa bát đĩa cùng nhau.",
      "audio": "/english/sentences/family/31.mp3"
    },
    {
      "english": "After dinner, we watch television together.",
      "vietnamese": "Sau bữa tối, chúng tôi xem truyền hình cùng nhau.",
      "audio": "/english/sentences/family/32.mp3"
    },
    {
      "english": "After dinner, we play board games together.",
      "vietnamese": "Sau bữa tối, chúng tôi chơi trò chơi bàn cùng nhau.",
      "audio": "/english/sentences/family/33.mp3"
    },
    {
      "english": "After dinner, we take a walk together.",
      "vietnamese": "Sau bữa tối, chúng tôi đi dạo cùng nhau.",
      "audio": "/english/sentences/family/34.mp3"
    },
    {
      "english": "After dinner, we tell funny stories together.",
      "vietnamese": "Sau bữa tối, chúng tôi kể chuyện vui cùng nhau.",
      "audio": "/english/sentences/family/35.mp3"
    },
    {
      "english": "On weekends, my family goes to the market.",
      "vietnamese": "Cuối tuần, gia đình tôi đi chợ.",
      "audio": "/english/sentences/family/36.mp3"
    },
    {
      "english": "On weekends, my family cleans the house.",
      "vietnamese": "Cuối tuần, gia đình tôi dọn dẹp nhà cửa.",
      "audio": "/english/sentences/family/37.mp3"
    },
    {
      "english": "On weekends, my family visits our grandparents.",
      "vietnamese": "Cuối tuần, gia đình tôi thăm ông bà.",
      "audio": "/english/sentences/family/38.mp3"
    },
    {
      "english": "On weekends, my family cooks a big meal.",
      "vietnamese": "Cuối tuần, gia đình tôi nấu một bữa thịnh soạn.",
      "audio": "/english/sentences/family/39.mp3"
    },
    {
      "english": "On weekends, my family watches a movie together.",
      "vietnamese": "Cuối tuần, gia đình tôi xem phim cùng nhau.",
      "audio": "/english/sentences/family/40.mp3"
    },
    {
      "english": "My younger brother likes playing football.",
      "vietnamese": "Em trai tôi thích chơi bóng đá.",
      "audio": "/english/sentences/family/41.mp3"
    },
    {
      "english": "My younger brother likes drawing pictures.",
      "vietnamese": "Em trai tôi thích vẽ tranh.",
      "audio": "/english/sentences/family/42.mp3"
    },
    {
      "english": "My younger brother likes reading comics.",
      "vietnamese": "Em trai tôi thích đọc truyện tranh.",
      "audio": "/english/sentences/family/43.mp3"
    },
    {
      "english": "My younger brother likes building models.",
      "vietnamese": "Em trai tôi thích lắp mô hình.",
      "audio": "/english/sentences/family/44.mp3"
    },
    {
      "english": "My younger brother likes singing songs.",
      "vietnamese": "Em trai tôi thích hát.",
      "audio": "/english/sentences/family/45.mp3"
    },
    {
      "english": "I help my parents cook dinner.",
      "vietnamese": "Tôi giúp bố mẹ nấu bữa tối.",
      "audio": "/english/sentences/family/46.mp3"
    },
    {
      "english": "I help my parents clean the house.",
      "vietnamese": "Tôi giúp bố mẹ dọn nhà.",
      "audio": "/english/sentences/family/47.mp3"
    },
    {
      "english": "I help my parents water the plants.",
      "vietnamese": "Tôi giúp bố mẹ tưới cây.",
      "audio": "/english/sentences/family/48.mp3"
    },
    {
      "english": "I help my parents wash the dishes.",
      "vietnamese": "Tôi giúp bố mẹ rửa bát.",
      "audio": "/english/sentences/family/49.mp3"
    },
    {
      "english": "I help my parents go shopping.",
      "vietnamese": "Tôi giúp bố mẹ đi mua sắm.",
      "audio": "/english/sentences/family/50.mp3"
    }
  ],
  "weather": [
    {
      "english": "Today is sunny.",
      "vietnamese": "Hôm nay trời nắng.",
      "audio": "/english/sentences/weather/01.mp3"
    },
    {
      "english": "Today is cloudy.",
      "vietnamese": "Hôm nay trời nhiều mây.",
      "audio": "/english/sentences/weather/02.mp3"
    },
    {
      "english": "Today is rainy.",
      "vietnamese": "Hôm nay trời mưa.",
      "audio": "/english/sentences/weather/03.mp3"
    },
    {
      "english": "Today is windy.",
      "vietnamese": "Hôm nay trời có gió.",
      "audio": "/english/sentences/weather/04.mp3"
    },
    {
      "english": "Today is cold.",
      "vietnamese": "Hôm nay trời lạnh.",
      "audio": "/english/sentences/weather/05.mp3"
    },
    {
      "english": "The temperature is about twenty degrees.",
      "vietnamese": "Nhiệt độ khoảng 20 độ.",
      "audio": "/english/sentences/weather/06.mp3"
    },
    {
      "english": "The temperature is about twenty-five degrees.",
      "vietnamese": "Nhiệt độ khoảng 25 độ.",
      "audio": "/english/sentences/weather/07.mp3"
    },
    {
      "english": "The temperature is about thirty degrees.",
      "vietnamese": "Nhiệt độ khoảng 30 độ.",
      "audio": "/english/sentences/weather/08.mp3"
    },
    {
      "english": "The temperature is about thirty-two degrees.",
      "vietnamese": "Nhiệt độ khoảng 32 độ.",
      "audio": "/english/sentences/weather/09.mp3"
    },
    {
      "english": "The temperature is about thirty-five degrees.",
      "vietnamese": "Nhiệt độ khoảng 35 độ.",
      "audio": "/english/sentences/weather/10.mp3"
    },
    {
      "english": "The weather in Hanoi is cool today.",
      "vietnamese": "Thời tiết ở Hà Nội mát mẻ hôm nay.",
      "audio": "/english/sentences/weather/11.mp3"
    },
    {
      "english": "The weather in Da Nang is sunny today.",
      "vietnamese": "Thời tiết ở Đà Nẵng nắng hôm nay.",
      "audio": "/english/sentences/weather/12.mp3"
    },
    {
      "english": "The weather in Ho Chi Minh City is hot today.",
      "vietnamese": "Thời tiết ở Thành phố Hồ Chí Minh nóng hôm nay.",
      "audio": "/english/sentences/weather/13.mp3"
    },
    {
      "english": "The weather in Hue is rainy today.",
      "vietnamese": "Thời tiết ở Huế mưa hôm nay.",
      "audio": "/english/sentences/weather/14.mp3"
    },
    {
      "english": "The weather in Da Lat is cold today.",
      "vietnamese": "Thời tiết ở Đà Lạt lạnh hôm nay.",
      "audio": "/english/sentences/weather/15.mp3"
    },
    {
      "english": "I use an umbrella when it is cold.",
      "vietnamese": "Tôi dùng cái ô khi trời lạnh.",
      "audio": "/english/sentences/weather/16.mp3"
    },
    {
      "english": "I use a raincoat when it is cold.",
      "vietnamese": "Tôi dùng áo mưa khi trời lạnh.",
      "audio": "/english/sentences/weather/17.mp3"
    },
    {
      "english": "I use a warm coat when it is cold.",
      "vietnamese": "Tôi dùng áo ấm khi trời lạnh.",
      "audio": "/english/sentences/weather/18.mp3"
    },
    {
      "english": "I use a scarf when it is cold.",
      "vietnamese": "Tôi dùng khăn quàng khi trời lạnh.",
      "audio": "/english/sentences/weather/19.mp3"
    },
    {
      "english": "I use gloves when it is cold.",
      "vietnamese": "Tôi dùng găng tay khi trời lạnh.",
      "audio": "/english/sentences/weather/20.mp3"
    },
    {
      "english": "When it rains, I take an umbrella.",
      "vietnamese": "Khi trời mưa, tôi mang theo ô.",
      "audio": "/english/sentences/weather/21.mp3"
    },
    {
      "english": "When it rains, I wear a raincoat.",
      "vietnamese": "Khi trời mưa, tôi mặc áo mưa.",
      "audio": "/english/sentences/weather/22.mp3"
    },
    {
      "english": "When it rains, I stay at home.",
      "vietnamese": "Khi trời mưa, tôi ở nhà.",
      "audio": "/english/sentences/weather/23.mp3"
    },
    {
      "english": "When it rains, I walk carefully.",
      "vietnamese": "Khi trời mưa, tôi đi bộ cẩn thận.",
      "audio": "/english/sentences/weather/24.mp3"
    },
    {
      "english": "When it rains, I close the windows.",
      "vietnamese": "Khi trời mưa, tôi đóng cửa sổ.",
      "audio": "/english/sentences/weather/25.mp3"
    },
    {
      "english": "The sky looks clear this morning.",
      "vietnamese": "Bầu trời trông trong xanh vào sáng nay.",
      "audio": "/english/sentences/weather/26.mp3"
    },
    {
      "english": "The sky looks bright this morning.",
      "vietnamese": "Bầu trời trông sáng vào sáng nay.",
      "audio": "/english/sentences/weather/27.mp3"
    },
    {
      "english": "The sky looks grey this morning.",
      "vietnamese": "Bầu trời trông xám vào sáng nay.",
      "audio": "/english/sentences/weather/28.mp3"
    },
    {
      "english": "The sky looks dark this morning.",
      "vietnamese": "Bầu trời trông tối vào sáng nay.",
      "audio": "/english/sentences/weather/29.mp3"
    },
    {
      "english": "The sky looks blue this morning.",
      "vietnamese": "Bầu trời trông xanh vào sáng nay.",
      "audio": "/english/sentences/weather/30.mp3"
    },
    {
      "english": "In summer, the weather is usually hot.",
      "vietnamese": "Vào mùa hè, thời tiết thường nóng.",
      "audio": "/english/sentences/weather/31.mp3"
    },
    {
      "english": "In summer, the weather is usually sunny.",
      "vietnamese": "Vào mùa hè, thời tiết thường nắng.",
      "audio": "/english/sentences/weather/32.mp3"
    },
    {
      "english": "In summer, the weather is usually humid.",
      "vietnamese": "Vào mùa hè, thời tiết thường ẩm.",
      "audio": "/english/sentences/weather/33.mp3"
    },
    {
      "english": "In summer, the weather is usually dry.",
      "vietnamese": "Vào mùa hè, thời tiết thường khô.",
      "audio": "/english/sentences/weather/34.mp3"
    },
    {
      "english": "In summer, the weather is usually warm.",
      "vietnamese": "Vào mùa hè, thời tiết thường ấm.",
      "audio": "/english/sentences/weather/35.mp3"
    },
    {
      "english": "I check the weather forecast every morning.",
      "vietnamese": "Tôi xem dự báo thời tiết mỗi sáng.",
      "audio": "/english/sentences/weather/36.mp3"
    },
    {
      "english": "I check the weather forecast before going out.",
      "vietnamese": "Tôi xem dự báo thời tiết trước khi ra ngoài.",
      "audio": "/english/sentences/weather/37.mp3"
    },
    {
      "english": "I check the weather forecast on my phone.",
      "vietnamese": "Tôi xem dự báo thời tiết trên điện thoại.",
      "audio": "/english/sentences/weather/38.mp3"
    },
    {
      "english": "I check the weather forecast before a trip.",
      "vietnamese": "Tôi xem dự báo thời tiết trước một chuyến đi.",
      "audio": "/english/sentences/weather/39.mp3"
    },
    {
      "english": "I check the weather forecast after dinner.",
      "vietnamese": "Tôi xem dự báo thời tiết sau bữa tối.",
      "audio": "/english/sentences/weather/40.mp3"
    },
    {
      "english": "It feels warmer when the sun comes out.",
      "vietnamese": "Trời trở nên ấm hơn khi mặt trời lên.",
      "audio": "/english/sentences/weather/41.mp3"
    },
    {
      "english": "It feels brighter when the sun comes out.",
      "vietnamese": "Trời trở nên sáng hơn khi mặt trời lên.",
      "audio": "/english/sentences/weather/42.mp3"
    },
    {
      "english": "It feels hotter when the sun comes out.",
      "vietnamese": "Trời trở nên nóng hơn khi mặt trời lên.",
      "audio": "/english/sentences/weather/43.mp3"
    },
    {
      "english": "It feels nicer when the sun comes out.",
      "vietnamese": "Trời trở nên dễ chịu hơn khi mặt trời lên.",
      "audio": "/english/sentences/weather/44.mp3"
    },
    {
      "english": "It feels drier when the sun comes out.",
      "vietnamese": "Trời trở nên khô hơn khi mặt trời lên.",
      "audio": "/english/sentences/weather/45.mp3"
    },
    {
      "english": "Children love playing in the park on sunny days.",
      "vietnamese": "Trẻ em thích chơi trong công viên vào những ngày nắng.",
      "audio": "/english/sentences/weather/46.mp3"
    },
    {
      "english": "Children love riding bikes on sunny days.",
      "vietnamese": "Trẻ em thích đi xe đạp vào những ngày nắng.",
      "audio": "/english/sentences/weather/47.mp3"
    },
    {
      "english": "Children love flying kites on sunny days.",
      "vietnamese": "Trẻ em thích thả diều vào những ngày nắng.",
      "audio": "/english/sentences/weather/48.mp3"
    },
    {
      "english": "Children love swimming on sunny days.",
      "vietnamese": "Trẻ em thích bơi lội vào những ngày nắng.",
      "audio": "/english/sentences/weather/49.mp3"
    },
    {
      "english": "Children love having a picnic on sunny days.",
      "vietnamese": "Trẻ em thích đi dã ngoại vào những ngày nắng.",
      "audio": "/english/sentences/weather/50.mp3"
    }
  ],
  "travel": [
    {
      "english": "We bought tickets at the station yesterday.",
      "vietnamese": "Chúng tôi mua vé ở nhà ga hôm qua.",
      "audio": "/english/sentences/travel/01.mp3"
    },
    {
      "english": "We bought tickets at the station last Friday.",
      "vietnamese": "Chúng tôi mua vé ở nhà ga thứ Sáu tuần trước.",
      "audio": "/english/sentences/travel/02.mp3"
    },
    {
      "english": "We bought tickets at the station this morning.",
      "vietnamese": "Chúng tôi mua vé ở nhà ga sáng nay.",
      "audio": "/english/sentences/travel/03.mp3"
    },
    {
      "english": "We bought tickets at the station early.",
      "vietnamese": "Chúng tôi mua vé ở nhà ga sớm.",
      "audio": "/english/sentences/travel/04.mp3"
    },
    {
      "english": "We bought tickets at the station before the trip.",
      "vietnamese": "Chúng tôi mua vé ở nhà ga trước chuyến đi.",
      "audio": "/english/sentences/travel/05.mp3"
    },
    {
      "english": "Our train leaves at five fifteen.",
      "vietnamese": "Tàu của chúng tôi khởi hành lúc 5 giờ 15.",
      "audio": "/english/sentences/travel/06.mp3"
    },
    {
      "english": "Our train leaves at six o’clock.",
      "vietnamese": "Tàu của chúng tôi khởi hành lúc 6 giờ.",
      "audio": "/english/sentences/travel/07.mp3"
    },
    {
      "english": "Our train leaves at seven thirty.",
      "vietnamese": "Tàu của chúng tôi khởi hành lúc 7 giờ 30.",
      "audio": "/english/sentences/travel/08.mp3"
    },
    {
      "english": "Our train leaves at eight forty-five.",
      "vietnamese": "Tàu của chúng tôi khởi hành lúc 8 giờ 45.",
      "audio": "/english/sentences/travel/09.mp3"
    },
    {
      "english": "Our train leaves at nine o’clock.",
      "vietnamese": "Tàu của chúng tôi khởi hành lúc 9 giờ.",
      "audio": "/english/sentences/travel/10.mp3"
    },
    {
      "english": "The train arrived on time.",
      "vietnamese": "Tàu đã đến đúng giờ.",
      "audio": "/english/sentences/travel/11.mp3"
    },
    {
      "english": "The train arrived early.",
      "vietnamese": "Tàu đã đến sớm.",
      "audio": "/english/sentences/travel/12.mp3"
    },
    {
      "english": "The train arrived late.",
      "vietnamese": "Tàu đã đến muộn.",
      "audio": "/english/sentences/travel/13.mp3"
    },
    {
      "english": "The train arrived ten minutes late.",
      "vietnamese": "Tàu đã đến muộn mười phút.",
      "audio": "/english/sentences/travel/14.mp3"
    },
    {
      "english": "The train arrived ahead of schedule.",
      "vietnamese": "Tàu đã đến sớm hơn lịch trình.",
      "audio": "/english/sentences/travel/15.mp3"
    },
    {
      "english": "I sat by the window during the journey.",
      "vietnamese": "Tôi ngồi cạnh cửa sổ trong suốt chuyến đi.",
      "audio": "/english/sentences/travel/16.mp3"
    },
    {
      "english": "I sat next to my friend during the journey.",
      "vietnamese": "Tôi ngồi cạnh bạn tôi trong suốt chuyến đi.",
      "audio": "/english/sentences/travel/17.mp3"
    },
    {
      "english": "I sat at the front during the journey.",
      "vietnamese": "Tôi ngồi ở phía trước trong suốt chuyến đi.",
      "audio": "/english/sentences/travel/18.mp3"
    },
    {
      "english": "I sat in the quiet carriage during the journey.",
      "vietnamese": "Tôi ngồi trong toa yên tĩnh trong suốt chuyến đi.",
      "audio": "/english/sentences/travel/19.mp3"
    },
    {
      "english": "I sat near the door during the journey.",
      "vietnamese": "Tôi ngồi gần cửa ra vào trong suốt chuyến đi.",
      "audio": "/english/sentences/travel/20.mp3"
    },
    {
      "english": "The station is crowded at this time.",
      "vietnamese": "Nhà ga đông người vào giờ này.",
      "audio": "/english/sentences/travel/21.mp3"
    },
    {
      "english": "The station is quiet at this time.",
      "vietnamese": "Nhà ga yên tĩnh vào giờ này.",
      "audio": "/english/sentences/travel/22.mp3"
    },
    {
      "english": "The station is busy at this time.",
      "vietnamese": "Nhà ga nhộn nhịp vào giờ này.",
      "audio": "/english/sentences/travel/23.mp3"
    },
    {
      "english": "The station is clean at this time.",
      "vietnamese": "Nhà ga sạch sẽ vào giờ này.",
      "audio": "/english/sentences/travel/24.mp3"
    },
    {
      "english": "The station is bright at this time.",
      "vietnamese": "Nhà ga sáng sủa vào giờ này.",
      "audio": "/english/sentences/travel/25.mp3"
    },
    {
      "english": "I put my luggage on the shelf.",
      "vietnamese": "Tôi đặt hành lý trên giá để hành lý.",
      "audio": "/english/sentences/travel/26.mp3"
    },
    {
      "english": "I put my luggage under the seat.",
      "vietnamese": "Tôi đặt hành lý dưới ghế.",
      "audio": "/english/sentences/travel/27.mp3"
    },
    {
      "english": "I put my luggage next to me.",
      "vietnamese": "Tôi đặt hành lý bên cạnh tôi.",
      "audio": "/english/sentences/travel/28.mp3"
    },
    {
      "english": "I put my luggage by my feet.",
      "vietnamese": "Tôi đặt hành lý dưới chân tôi.",
      "audio": "/english/sentences/travel/29.mp3"
    },
    {
      "english": "I put my luggage near the door.",
      "vietnamese": "Tôi đặt hành lý gần cửa ra vào.",
      "audio": "/english/sentences/travel/30.mp3"
    },
    {
      "english": "We waited for the train for ten minutes.",
      "vietnamese": "Chúng tôi đợi tàu trong mười phút.",
      "audio": "/english/sentences/travel/31.mp3"
    },
    {
      "english": "We waited for the train for twenty minutes.",
      "vietnamese": "Chúng tôi đợi tàu trong hai mươi phút.",
      "audio": "/english/sentences/travel/32.mp3"
    },
    {
      "english": "We waited for the train for half an hour.",
      "vietnamese": "Chúng tôi đợi tàu trong nửa tiếng.",
      "audio": "/english/sentences/travel/33.mp3"
    },
    {
      "english": "We waited for the train for an hour.",
      "vietnamese": "Chúng tôi đợi tàu trong một tiếng.",
      "audio": "/english/sentences/travel/34.mp3"
    },
    {
      "english": "We waited for the train for forty-five minutes.",
      "vietnamese": "Chúng tôi đợi tàu trong bốn mươi lăm phút.",
      "audio": "/english/sentences/travel/35.mp3"
    },
    {
      "english": "Because of the heavy rain, the train was cancelled.",
      "vietnamese": "Vì trời mưa lớn, tàu đã bị hủy.",
      "audio": "/english/sentences/travel/36.mp3"
    },
    {
      "english": "Because of the heavy rain, the train was delayed.",
      "vietnamese": "Vì trời mưa lớn, tàu đã bị hoãn.",
      "audio": "/english/sentences/travel/37.mp3"
    },
    {
      "english": "Because of the heavy rain, the train was late.",
      "vietnamese": "Vì trời mưa lớn, tàu đã đến muộn.",
      "audio": "/english/sentences/travel/38.mp3"
    },
    {
      "english": "Because of the heavy rain, the train was much slower.",
      "vietnamese": "Vì trời mưa lớn, tàu đã chạy chậm hơn nhiều.",
      "audio": "/english/sentences/travel/39.mp3"
    },
    {
      "english": "Because of the heavy rain, the train was thirty minutes late.",
      "vietnamese": "Vì trời mưa lớn, tàu đã muộn ba mươi phút.",
      "audio": "/english/sentences/travel/40.mp3"
    },
    {
      "english": "I bought a bottle of water before boarding the train.",
      "vietnamese": "Tôi đã mua một chai nước trước khi lên tàu.",
      "audio": "/english/sentences/travel/41.mp3"
    },
    {
      "english": "I bought a newspaper before boarding the train.",
      "vietnamese": "Tôi đã mua một tờ báo trước khi lên tàu.",
      "audio": "/english/sentences/travel/42.mp3"
    },
    {
      "english": "I bought some snacks before boarding the train.",
      "vietnamese": "Tôi đã mua vài món ăn nhẹ trước khi lên tàu.",
      "audio": "/english/sentences/travel/43.mp3"
    },
    {
      "english": "I bought a cup of coffee before boarding the train.",
      "vietnamese": "Tôi đã mua một cốc cà phê trước khi lên tàu.",
      "audio": "/english/sentences/travel/44.mp3"
    },
    {
      "english": "I bought a sandwich before boarding the train.",
      "vietnamese": "Tôi đã mua một chiếc bánh sandwich trước khi lên tàu.",
      "audio": "/english/sentences/travel/45.mp3"
    },
    {
      "english": "We reached our destination at noon.",
      "vietnamese": "Chúng tôi đến nơi vào buổi trưa.",
      "audio": "/english/sentences/travel/46.mp3"
    },
    {
      "english": "We reached our destination in the evening.",
      "vietnamese": "Chúng tôi đến nơi vào buổi tối.",
      "audio": "/english/sentences/travel/47.mp3"
    },
    {
      "english": "We reached our destination at night.",
      "vietnamese": "Chúng tôi đến nơi vào ban đêm.",
      "audio": "/english/sentences/travel/48.mp3"
    },
    {
      "english": "We reached our destination the next morning.",
      "vietnamese": "Chúng tôi đến nơi sáng hôm sau.",
      "audio": "/english/sentences/travel/49.mp3"
    },
    {
      "english": "We reached our destination before dark.",
      "vietnamese": "Chúng tôi đến nơi trước khi trời tối.",
      "audio": "/english/sentences/travel/50.mp3"
    }
  ],
  "shopping": [
    {
      "english": "Last Saturday, I went to the market with my mother.",
      "vietnamese": "Thứ Bảy tuần trước, tôi đã đến khu chợ cùng mẹ.",
      "audio": "/english/sentences/shopping/01.mp3"
    },
    {
      "english": "Last Saturday, I went to the supermarket with my mother.",
      "vietnamese": "Thứ Bảy tuần trước, tôi đã đến siêu thị cùng mẹ.",
      "audio": "/english/sentences/shopping/02.mp3"
    },
    {
      "english": "Last Saturday, I went to a small shop with my mother.",
      "vietnamese": "Thứ Bảy tuần trước, tôi đã đến một cửa hàng nhỏ cùng mẹ.",
      "audio": "/english/sentences/shopping/03.mp3"
    },
    {
      "english": "Last Saturday, I went to the shopping centre with my mother.",
      "vietnamese": "Thứ Bảy tuần trước, tôi đã đến trung tâm mua sắm cùng mẹ.",
      "audio": "/english/sentences/shopping/04.mp3"
    },
    {
      "english": "Last Saturday, I went to the clothes store with my mother.",
      "vietnamese": "Thứ Bảy tuần trước, tôi đã đến cửa hàng quần áo cùng mẹ.",
      "audio": "/english/sentences/shopping/05.mp3"
    },
    {
      "english": "We bought some fresh vegetables.",
      "vietnamese": "Chúng tôi đã mua một ít rau tươi.",
      "audio": "/english/sentences/shopping/06.mp3"
    },
    {
      "english": "We bought a new shirt.",
      "vietnamese": "Chúng tôi đã mua một chiếc áo sơ mi mới.",
      "audio": "/english/sentences/shopping/07.mp3"
    },
    {
      "english": "We bought two bottles of milk.",
      "vietnamese": "Chúng tôi đã mua hai chai sữa.",
      "audio": "/english/sentences/shopping/08.mp3"
    },
    {
      "english": "We bought a pair of shoes.",
      "vietnamese": "Chúng tôi đã mua một đôi giày.",
      "audio": "/english/sentences/shopping/09.mp3"
    },
    {
      "english": "We bought a birthday present.",
      "vietnamese": "Chúng tôi đã mua một món quà sinh nhật.",
      "audio": "/english/sentences/shopping/10.mp3"
    },
    {
      "english": "The shop was busy in the afternoon.",
      "vietnamese": "Cửa hàng đông khách vào buổi chiều.",
      "audio": "/english/sentences/shopping/11.mp3"
    },
    {
      "english": "The shop was quiet in the afternoon.",
      "vietnamese": "Cửa hàng vắng vẻ vào buổi chiều.",
      "audio": "/english/sentences/shopping/12.mp3"
    },
    {
      "english": "The shop was crowded in the afternoon.",
      "vietnamese": "Cửa hàng chật kín người vào buổi chiều.",
      "audio": "/english/sentences/shopping/13.mp3"
    },
    {
      "english": "The shop was almost empty in the afternoon.",
      "vietnamese": "Cửa hàng gần như trống vào buổi chiều.",
      "audio": "/english/sentences/shopping/14.mp3"
    },
    {
      "english": "The shop was full of customers in the afternoon.",
      "vietnamese": "Cửa hàng đầy khách hàng vào buổi chiều.",
      "audio": "/english/sentences/shopping/15.mp3"
    },
    {
      "english": "The seller was very friendly.",
      "vietnamese": "Người bán hàng rất thân thiện.",
      "audio": "/english/sentences/shopping/16.mp3"
    },
    {
      "english": "The seller was very helpful.",
      "vietnamese": "Người bán hàng rất hay giúp đỡ.",
      "audio": "/english/sentences/shopping/17.mp3"
    },
    {
      "english": "The seller was very patient.",
      "vietnamese": "Người bán hàng rất kiên nhẫn.",
      "audio": "/english/sentences/shopping/18.mp3"
    },
    {
      "english": "The seller was very polite.",
      "vietnamese": "Người bán hàng rất lịch sự.",
      "audio": "/english/sentences/shopping/19.mp3"
    },
    {
      "english": "The seller was very cheerful.",
      "vietnamese": "Người bán hàng rất vui vẻ.",
      "audio": "/english/sentences/shopping/20.mp3"
    },
    {
      "english": "This shirt costs fifty thousand dong.",
      "vietnamese": "Chiếc áo này có giá năm mươi nghìn đồng.",
      "audio": "/english/sentences/shopping/21.mp3"
    },
    {
      "english": "That bag costs one hundred thousand dong.",
      "vietnamese": "Chiếc túi kia có giá một trăm nghìn đồng.",
      "audio": "/english/sentences/shopping/22.mp3"
    },
    {
      "english": "The pair of shoes costs two hundred thousand dong.",
      "vietnamese": "Đôi giày có giá hai trăm nghìn đồng.",
      "audio": "/english/sentences/shopping/23.mp3"
    },
    {
      "english": "This jacket costs three hundred thousand dong.",
      "vietnamese": "Chiếc áo khoác này có giá ba trăm nghìn đồng.",
      "audio": "/english/sentences/shopping/24.mp3"
    },
    {
      "english": "The red hat costs five hundred thousand dong.",
      "vietnamese": "Chiếc mũ đỏ có giá năm trăm nghìn đồng.",
      "audio": "/english/sentences/shopping/25.mp3"
    },
    {
      "english": "I paid for the shirt in cash.",
      "vietnamese": "Tôi đã trả tiền cho chiếc áo bằng tiền mặt.",
      "audio": "/english/sentences/shopping/26.mp3"
    },
    {
      "english": "I paid for the shirt by card.",
      "vietnamese": "Tôi đã trả tiền cho chiếc áo bằng thẻ.",
      "audio": "/english/sentences/shopping/27.mp3"
    },
    {
      "english": "I paid for the shirt with my phone.",
      "vietnamese": "Tôi đã trả tiền cho chiếc áo bằng điện thoại.",
      "audio": "/english/sentences/shopping/28.mp3"
    },
    {
      "english": "I paid for the shirt at the counter.",
      "vietnamese": "Tôi đã trả tiền cho chiếc áo tại quầy thu ngân.",
      "audio": "/english/sentences/shopping/29.mp3"
    },
    {
      "english": "I paid for the shirt online.",
      "vietnamese": "Tôi đã trả tiền cho chiếc áo trực tuyến.",
      "audio": "/english/sentences/shopping/30.mp3"
    },
    {
      "english": "The shop assistant gave me a receipt.",
      "vietnamese": "Nhân viên bán hàng đưa cho tôi hóa đơn.",
      "audio": "/english/sentences/shopping/31.mp3"
    },
    {
      "english": "The shop assistant helped me find the right size.",
      "vietnamese": "Nhân viên bán hàng giúp tôi tìm đúng cỡ.",
      "audio": "/english/sentences/shopping/32.mp3"
    },
    {
      "english": "The shop assistant showed me a new style.",
      "vietnamese": "Nhân viên bán hàng giới thiệu cho tôi kiểu mới.",
      "audio": "/english/sentences/shopping/33.mp3"
    },
    {
      "english": "The shop assistant wrapped the gift for me.",
      "vietnamese": "Nhân viên bán hàng gói quà giúp tôi.",
      "audio": "/english/sentences/shopping/34.mp3"
    },
    {
      "english": "The shop assistant answered my questions.",
      "vietnamese": "Nhân viên bán hàng trả lời câu hỏi của tôi.",
      "audio": "/english/sentences/shopping/35.mp3"
    },
    {
      "english": "I paid two hundred thousand dong for everything.",
      "vietnamese": "Tôi đã trả hai trăm nghìn đồng cho tất cả.",
      "audio": "/english/sentences/shopping/36.mp3"
    },
    {
      "english": "I paid three hundred and fifty thousand dong for everything.",
      "vietnamese": "Tôi đã trả ba trăm năm mươi nghìn đồng cho tất cả.",
      "audio": "/english/sentences/shopping/37.mp3"
    },
    {
      "english": "I paid five hundred thousand dong for everything.",
      "vietnamese": "Tôi đã trả năm trăm nghìn đồng cho tất cả.",
      "audio": "/english/sentences/shopping/38.mp3"
    },
    {
      "english": "I paid one million dong for everything.",
      "vietnamese": "Tôi đã trả một triệu đồng cho tất cả.",
      "audio": "/english/sentences/shopping/39.mp3"
    },
    {
      "english": "I paid eight hundred thousand dong for everything.",
      "vietnamese": "Tôi đã trả tám trăm nghìn đồng cho tất cả.",
      "audio": "/english/sentences/shopping/40.mp3"
    },
    {
      "english": "I chose the shirt because it was comfortable.",
      "vietnamese": "Tôi chọn chiếc áo vì nó thoải mái.",
      "audio": "/english/sentences/shopping/41.mp3"
    },
    {
      "english": "I chose the shirt because it was cheap.",
      "vietnamese": "Tôi chọn chiếc áo vì nó rẻ.",
      "audio": "/english/sentences/shopping/42.mp3"
    },
    {
      "english": "I chose the shirt because it was pretty.",
      "vietnamese": "Tôi chọn chiếc áo vì nó xinh đẹp.",
      "audio": "/english/sentences/shopping/43.mp3"
    },
    {
      "english": "I chose the shirt because it was the right size.",
      "vietnamese": "Tôi chọn chiếc áo vì nó đúng cỡ.",
      "audio": "/english/sentences/shopping/44.mp3"
    },
    {
      "english": "I chose the shirt because it was made of cotton.",
      "vietnamese": "Tôi chọn chiếc áo vì nó được làm bằng vải cotton.",
      "audio": "/english/sentences/shopping/45.mp3"
    },
    {
      "english": "After shopping, we stopped for a drink.",
      "vietnamese": "Sau khi mua sắm, chúng tôi dừng lại uống nước.",
      "audio": "/english/sentences/shopping/46.mp3"
    },
    {
      "english": "After shopping, we went home happily.",
      "vietnamese": "Sau khi mua sắm, chúng tôi về nhà vui vẻ.",
      "audio": "/english/sentences/shopping/47.mp3"
    },
    {
      "english": "After shopping, we carried the bags together.",
      "vietnamese": "Sau khi mua sắm, chúng tôi cùng xách túi đồ.",
      "audio": "/english/sentences/shopping/48.mp3"
    },
    {
      "english": "After shopping, we counted our change.",
      "vietnamese": "Sau khi mua sắm, chúng tôi đếm tiền thừa.",
      "audio": "/english/sentences/shopping/49.mp3"
    },
    {
      "english": "After shopping, we put the things away.",
      "vietnamese": "Sau khi mua sắm, chúng tôi cất đồ đi.",
      "audio": "/english/sentences/shopping/50.mp3"
    }
  ],
  "food": [
    {
      "english": "My favourite food is noodle soup.",
      "vietnamese": "Món ăn yêu thích của tôi là mì nước.",
      "audio": "/english/sentences/food/01.mp3"
    },
    {
      "english": "My favourite food is fried rice.",
      "vietnamese": "Món ăn yêu thích của tôi là cơm rang.",
      "audio": "/english/sentences/food/02.mp3"
    },
    {
      "english": "My favourite food is grilled fish.",
      "vietnamese": "Món ăn yêu thích của tôi là cá nướng.",
      "audio": "/english/sentences/food/03.mp3"
    },
    {
      "english": "My favourite food is spring rolls.",
      "vietnamese": "Món ăn yêu thích của tôi là chả giò.",
      "audio": "/english/sentences/food/04.mp3"
    },
    {
      "english": "My favourite food is banana cake.",
      "vietnamese": "Món ăn yêu thích của tôi là bánh chuối.",
      "audio": "/english/sentences/food/05.mp3"
    },
    {
      "english": "I often cook chicken soup at home.",
      "vietnamese": "Tôi thường nấu súp gà ở nhà.",
      "audio": "/english/sentences/food/06.mp3"
    },
    {
      "english": "I often cook rice at home.",
      "vietnamese": "Tôi thường nấu cơm ở nhà.",
      "audio": "/english/sentences/food/07.mp3"
    },
    {
      "english": "I often cook noodles at home.",
      "vietnamese": "Tôi thường nấu mì ở nhà.",
      "audio": "/english/sentences/food/08.mp3"
    },
    {
      "english": "I often cook vegetable soup at home.",
      "vietnamese": "Tôi thường nấu súp rau ở nhà.",
      "audio": "/english/sentences/food/09.mp3"
    },
    {
      "english": "I often cook fish at home.",
      "vietnamese": "Tôi thường nấu cá ở nhà.",
      "audio": "/english/sentences/food/10.mp3"
    },
    {
      "english": "We add a little salt to the dish.",
      "vietnamese": "Chúng tôi thêm một chút muối vào món ăn.",
      "audio": "/english/sentences/food/11.mp3"
    },
    {
      "english": "We add some pepper to the dish.",
      "vietnamese": "Chúng tôi thêm một ít tiêu vào món ăn.",
      "audio": "/english/sentences/food/12.mp3"
    },
    {
      "english": "We add a little lime juice to the dish.",
      "vietnamese": "Chúng tôi thêm một chút nước cốt chanh vào món ăn.",
      "audio": "/english/sentences/food/13.mp3"
    },
    {
      "english": "We add fresh herbs to the dish.",
      "vietnamese": "Chúng tôi thêm rau thơm tươi vào món ăn.",
      "audio": "/english/sentences/food/14.mp3"
    },
    {
      "english": "We add a spoonful of sugar to the dish.",
      "vietnamese": "Chúng tôi thêm một thìa đường vào món ăn.",
      "audio": "/english/sentences/food/15.mp3"
    },
    {
      "english": "The dish tastes fresh.",
      "vietnamese": "Món ăn có vị tươi ngon.",
      "audio": "/english/sentences/food/16.mp3"
    },
    {
      "english": "The dish tastes spicy.",
      "vietnamese": "Món ăn có vị cay.",
      "audio": "/english/sentences/food/17.mp3"
    },
    {
      "english": "The dish tastes sweet.",
      "vietnamese": "Món ăn có vị ngọt.",
      "audio": "/english/sentences/food/18.mp3"
    },
    {
      "english": "The dish tastes salty.",
      "vietnamese": "Món ăn có vị mặn.",
      "audio": "/english/sentences/food/19.mp3"
    },
    {
      "english": "The dish tastes sour.",
      "vietnamese": "Món ăn có vị chua.",
      "audio": "/english/sentences/food/20.mp3"
    },
    {
      "english": "I eat breakfast at seven o'clock.",
      "vietnamese": "Tôi ăn bữa sáng lúc bảy giờ.",
      "audio": "/english/sentences/food/21.mp3"
    },
    {
      "english": "I eat lunch at twelve o'clock.",
      "vietnamese": "Tôi ăn bữa trưa lúc mười hai giờ.",
      "audio": "/english/sentences/food/22.mp3"
    },
    {
      "english": "I eat dinner at seven thirty.",
      "vietnamese": "Tôi ăn bữa tối lúc bảy giờ ba mươi.",
      "audio": "/english/sentences/food/23.mp3"
    },
    {
      "english": "I eat a snack at four o'clock.",
      "vietnamese": "Tôi ăn bữa nhẹ lúc bốn giờ.",
      "audio": "/english/sentences/food/24.mp3"
    },
    {
      "english": "I eat fruit at ten o'clock.",
      "vietnamese": "Tôi ăn trái cây lúc mười giờ.",
      "audio": "/english/sentences/food/25.mp3"
    },
    {
      "english": "The ingredients for this dish are rice and chicken.",
      "vietnamese": "Nguyên liệu cho món này gồm cơm và thịt gà.",
      "audio": "/english/sentences/food/26.mp3"
    },
    {
      "english": "The ingredients for this dish are eggs and tomatoes.",
      "vietnamese": "Nguyên liệu cho món này gồm trứng và cà chua.",
      "audio": "/english/sentences/food/27.mp3"
    },
    {
      "english": "The ingredients for this dish are fish and herbs.",
      "vietnamese": "Nguyên liệu cho món này gồm cá và rau thơm.",
      "audio": "/english/sentences/food/28.mp3"
    },
    {
      "english": "The ingredients for this dish are beef and onions.",
      "vietnamese": "Nguyên liệu cho món này gồm thịt bò và hành tây.",
      "audio": "/english/sentences/food/29.mp3"
    },
    {
      "english": "The ingredients for this dish are tofu and mushrooms.",
      "vietnamese": "Nguyên liệu cho món này gồm đậu phụ và nấm.",
      "audio": "/english/sentences/food/30.mp3"
    },
    {
      "english": "I learned to cook this dish from my mother.",
      "vietnamese": "Tôi học nấu món này từ mẹ tôi.",
      "audio": "/english/sentences/food/31.mp3"
    },
    {
      "english": "I learned to cook this dish from my grandmother.",
      "vietnamese": "Tôi học nấu món này từ bà tôi.",
      "audio": "/english/sentences/food/32.mp3"
    },
    {
      "english": "I learned to cook this dish from my sister.",
      "vietnamese": "Tôi học nấu món này từ chị gái tôi.",
      "audio": "/english/sentences/food/33.mp3"
    },
    {
      "english": "I learned to cook this dish from a cooking video.",
      "vietnamese": "Tôi học nấu món này từ một video dạy nấu ăn.",
      "audio": "/english/sentences/food/34.mp3"
    },
    {
      "english": "I learned to cook this dish from a recipe book.",
      "vietnamese": "Tôi học nấu món này từ một cuốn sách công thức.",
      "audio": "/english/sentences/food/35.mp3"
    },
    {
      "english": "It takes ten minutes to prepare this meal.",
      "vietnamese": "Mất mười phút để chuẩn bị bữa ăn này.",
      "audio": "/english/sentences/food/36.mp3"
    },
    {
      "english": "It takes twenty minutes to prepare this meal.",
      "vietnamese": "Mất hai mươi phút để chuẩn bị bữa ăn này.",
      "audio": "/english/sentences/food/37.mp3"
    },
    {
      "english": "It takes half an hour to prepare this meal.",
      "vietnamese": "Mất nửa giờ để chuẩn bị bữa ăn này.",
      "audio": "/english/sentences/food/38.mp3"
    },
    {
      "english": "It takes forty-five minutes to prepare this meal.",
      "vietnamese": "Mất bốn mươi lăm phút để chuẩn bị bữa ăn này.",
      "audio": "/english/sentences/food/39.mp3"
    },
    {
      "english": "It takes one hour to prepare this meal.",
      "vietnamese": "Mất một giờ để chuẩn bị bữa ăn này.",
      "audio": "/english/sentences/food/40.mp3"
    },
    {
      "english": "I like to eat this dish with steamed rice.",
      "vietnamese": "Tôi thích ăn món này với cơm trắng.",
      "audio": "/english/sentences/food/41.mp3"
    },
    {
      "english": "I like to eat this dish with fresh vegetables.",
      "vietnamese": "Tôi thích ăn món này với rau tươi.",
      "audio": "/english/sentences/food/42.mp3"
    },
    {
      "english": "I like to eat this dish with soy sauce.",
      "vietnamese": "Tôi thích ăn món này với nước tương.",
      "audio": "/english/sentences/food/43.mp3"
    },
    {
      "english": "I like to eat this dish with bread.",
      "vietnamese": "Tôi thích ăn món này với bánh mì.",
      "audio": "/english/sentences/food/44.mp3"
    },
    {
      "english": "I like to eat this dish with a bowl of soup.",
      "vietnamese": "Tôi thích ăn món này với một bát canh.",
      "audio": "/english/sentences/food/45.mp3"
    },
    {
      "english": "We usually buy food at the local market.",
      "vietnamese": "Chúng tôi thường mua thức ăn ở khu chợ gần nhà.",
      "audio": "/english/sentences/food/46.mp3"
    },
    {
      "english": "We usually buy food at the supermarket.",
      "vietnamese": "Chúng tôi thường mua thức ăn ở siêu thị.",
      "audio": "/english/sentences/food/47.mp3"
    },
    {
      "english": "We usually buy food at a small grocery shop.",
      "vietnamese": "Chúng tôi thường mua thức ăn ở một cửa hàng tạp hóa nhỏ.",
      "audio": "/english/sentences/food/48.mp3"
    },
    {
      "english": "We usually buy food at the corner shop.",
      "vietnamese": "Chúng tôi thường mua thức ăn ở cửa hàng ở góc phố.",
      "audio": "/english/sentences/food/49.mp3"
    },
    {
      "english": "We usually buy food at the farmers’ market.",
      "vietnamese": "Chúng tôi thường mua thức ăn ở chợ nông sản.",
      "audio": "/english/sentences/food/50.mp3"
    }
  ],
  "work": [
    {
      "english": "Before the meeting, I reviewed the latest report.",
      "vietnamese": "Trước cuộc họp, tôi đã xem lại báo cáo mới nhất.",
      "audio": "/english/sentences/work/01.mp3"
    },
    {
      "english": "Before the meeting, I checked my emails.",
      "vietnamese": "Trước cuộc họp, tôi kiểm tra email.",
      "audio": "/english/sentences/work/02.mp3"
    },
    {
      "english": "Before the meeting, I prepared the slides.",
      "vietnamese": "Trước cuộc họp, tôi chuẩn bị slide.",
      "audio": "/english/sentences/work/03.mp3"
    },
    {
      "english": "Before the meeting, I talked to my team.",
      "vietnamese": "Trước cuộc họp, tôi trò chuyện với nhóm.",
      "audio": "/english/sentences/work/04.mp3"
    },
    {
      "english": "Before the meeting, I wrote a short agenda.",
      "vietnamese": "Trước cuộc họp, tôi viết chương trình họp ngắn.",
      "audio": "/english/sentences/work/05.mp3"
    },
    {
      "english": "Our team meets every Monday.",
      "vietnamese": "Nhóm của chúng tôi họp mỗi thứ Hai.",
      "audio": "/english/sentences/work/06.mp3"
    },
    {
      "english": "Our team meets twice a week.",
      "vietnamese": "Nhóm của chúng tôi họp hai lần một tuần.",
      "audio": "/english/sentences/work/07.mp3"
    },
    {
      "english": "Our team meets every morning.",
      "vietnamese": "Nhóm của chúng tôi họp mỗi sáng.",
      "audio": "/english/sentences/work/08.mp3"
    },
    {
      "english": "Our team meets once a week.",
      "vietnamese": "Nhóm của chúng tôi họp mỗi tuần một lần.",
      "audio": "/english/sentences/work/09.mp3"
    },
    {
      "english": "Our team meets at the end of the month.",
      "vietnamese": "Nhóm của chúng tôi họp vào cuối tháng.",
      "audio": "/english/sentences/work/10.mp3"
    },
    {
      "english": "I am responsible for the weekly report.",
      "vietnamese": "Tôi phụ trách báo cáo hàng tuần.",
      "audio": "/english/sentences/work/11.mp3"
    },
    {
      "english": "I am responsible for customer support.",
      "vietnamese": "Tôi phụ trách hỗ trợ khách hàng.",
      "audio": "/english/sentences/work/12.mp3"
    },
    {
      "english": "I am responsible for the new project.",
      "vietnamese": "Tôi phụ trách dự án mới.",
      "audio": "/english/sentences/work/13.mp3"
    },
    {
      "english": "I am responsible for staff training.",
      "vietnamese": "Tôi phụ trách đào tạo nhân viên.",
      "audio": "/english/sentences/work/14.mp3"
    },
    {
      "english": "I am responsible for quality control.",
      "vietnamese": "Tôi phụ trách kiểm soát chất lượng.",
      "audio": "/english/sentences/work/15.mp3"
    },
    {
      "english": "My manager asked me to finish the report before Friday.",
      "vietnamese": "Quản lý của tôi yêu cầu tôi hoàn thành báo cáo trước thứ Sáu.",
      "audio": "/english/sentences/work/16.mp3"
    },
    {
      "english": "My manager asked me to join the online meeting.",
      "vietnamese": "Quản lý của tôi yêu cầu tôi tham gia cuộc họp trực tuyến.",
      "audio": "/english/sentences/work/17.mp3"
    },
    {
      "english": "My manager asked me to call the client.",
      "vietnamese": "Quản lý của tôi yêu cầu tôi gọi cho khách hàng.",
      "audio": "/english/sentences/work/18.mp3"
    },
    {
      "english": "My manager asked me to update the schedule.",
      "vietnamese": "Quản lý của tôi yêu cầu tôi cập nhật lịch trình.",
      "audio": "/english/sentences/work/19.mp3"
    },
    {
      "english": "My manager asked me to train the new staff.",
      "vietnamese": "Quản lý của tôi yêu cầu tôi đào tạo nhân viên mới.",
      "audio": "/english/sentences/work/20.mp3"
    },
    {
      "english": "The deadline for this task is Wednesday at noon.",
      "vietnamese": "Hạn chót cho công việc này là thứ Tư vào buổi trưa.",
      "audio": "/english/sentences/work/21.mp3"
    },
    {
      "english": "The deadline for this task is Friday afternoon.",
      "vietnamese": "Hạn chót cho công việc này là chiều thứ Sáu.",
      "audio": "/english/sentences/work/22.mp3"
    },
    {
      "english": "The deadline for this task is the end of this month.",
      "vietnamese": "Hạn chót cho công việc này là cuối tháng này.",
      "audio": "/english/sentences/work/23.mp3"
    },
    {
      "english": "The deadline for this task is next Monday.",
      "vietnamese": "Hạn chót cho công việc này là thứ Hai tới.",
      "audio": "/english/sentences/work/24.mp3"
    },
    {
      "english": "The deadline for this task is the fifteenth of May.",
      "vietnamese": "Hạn chót cho công việc này là ngày 15 tháng 5.",
      "audio": "/english/sentences/work/25.mp3"
    },
    {
      "english": "I usually reply to emails in the morning.",
      "vietnamese": "Tôi thường trả lời email vào buổi sáng.",
      "audio": "/english/sentences/work/26.mp3"
    },
    {
      "english": "I usually reply to emails after lunch.",
      "vietnamese": "Tôi thường trả lời email sau bữa trưa.",
      "audio": "/english/sentences/work/27.mp3"
    },
    {
      "english": "I usually reply to emails at the end of the day.",
      "vietnamese": "Tôi thường trả lời email vào cuối ngày.",
      "audio": "/english/sentences/work/28.mp3"
    },
    {
      "english": "I usually reply to emails before the meeting.",
      "vietnamese": "Tôi thường trả lời email trước cuộc họp.",
      "audio": "/english/sentences/work/29.mp3"
    },
    {
      "english": "I usually reply to emails within one hour.",
      "vietnamese": "Tôi thường trả lời email trong vòng một giờ.",
      "audio": "/english/sentences/work/30.mp3"
    },
    {
      "english": "We agreed to change the schedule.",
      "vietnamese": "Chúng tôi đã thống nhất đổi lịch.",
      "audio": "/english/sentences/work/31.mp3"
    },
    {
      "english": "We agreed to finish the project next week.",
      "vietnamese": "Chúng tôi đã thống nhất hoàn thành dự án vào tuần tới.",
      "audio": "/english/sentences/work/32.mp3"
    },
    {
      "english": "We agreed to share the report with everyone.",
      "vietnamese": "Chúng tôi đã thống nhất chia sẻ báo cáo với mọi người.",
      "audio": "/english/sentences/work/33.mp3"
    },
    {
      "english": "We agreed to hire two new developers.",
      "vietnamese": "Chúng tôi đã thống nhất tuyển hai lập trình viên mới.",
      "audio": "/english/sentences/work/34.mp3"
    },
    {
      "english": "We agreed to move the meeting online.",
      "vietnamese": "Chúng tôi đã thống nhất chuyển cuộc họp lên trực tuyến.",
      "audio": "/english/sentences/work/35.mp3"
    },
    {
      "english": "The latest report shows that sales increased by ten percent.",
      "vietnamese": "Báo cáo mới nhất cho thấy doanh số tăng mười phần trăm.",
      "audio": "/english/sentences/work/36.mp3"
    },
    {
      "english": "The latest report shows that our costs are falling.",
      "vietnamese": "Báo cáo mới nhất cho thấy chi phí của chúng tôi đang giảm.",
      "audio": "/english/sentences/work/37.mp3"
    },
    {
      "english": "The latest report shows that the client is happy.",
      "vietnamese": "Báo cáo mới nhất cho thấy khách hàng hài lòng.",
      "audio": "/english/sentences/work/38.mp3"
    },
    {
      "english": "The latest report shows that the project is on schedule.",
      "vietnamese": "Báo cáo mới nhất cho thấy dự án đúng tiến độ.",
      "audio": "/english/sentences/work/39.mp3"
    },
    {
      "english": "The latest report shows that we need more time.",
      "vietnamese": "Báo cáo mới nhất cho thấy chúng tôi cần thêm thời gian.",
      "audio": "/english/sentences/work/40.mp3"
    },
    {
      "english": "After work, I often go to the gym.",
      "vietnamese": "Sau giờ làm, tôi thường đi tập gym.",
      "audio": "/english/sentences/work/41.mp3"
    },
    {
      "english": "After work, I often have dinner with colleagues.",
      "vietnamese": "Sau giờ làm, tôi thường ăn tối cùng đồng nghiệp.",
      "audio": "/english/sentences/work/42.mp3"
    },
    {
      "english": "After work, I often take the bus home.",
      "vietnamese": "Sau giờ làm, tôi thường đi xe buýt về nhà.",
      "audio": "/english/sentences/work/43.mp3"
    },
    {
      "english": "After work, I often check my tasks for tomorrow.",
      "vietnamese": "Sau giờ làm, tôi thường kiểm tra công việc ngày mai.",
      "audio": "/english/sentences/work/44.mp3"
    },
    {
      "english": "After work, I often spend time with my family.",
      "vietnamese": "Sau giờ làm, tôi thường dành thời gian cho gia đình.",
      "audio": "/english/sentences/work/45.mp3"
    },
    {
      "english": "In the meeting, we discussed the new schedule.",
      "vietnamese": "Trong cuộc họp, chúng tôi thảo luận về lịch mới.",
      "audio": "/english/sentences/work/46.mp3"
    },
    {
      "english": "In the meeting, we discussed our budget.",
      "vietnamese": "Trong cuộc họp, chúng tôi thảo luận về ngân sách của chúng tôi.",
      "audio": "/english/sentences/work/47.mp3"
    },
    {
      "english": "In the meeting, we discussed a difficult problem.",
      "vietnamese": "Trong cuộc họp, chúng tôi thảo luận về một vấn đề khó.",
      "audio": "/english/sentences/work/48.mp3"
    },
    {
      "english": "In the meeting, we discussed the next project.",
      "vietnamese": "Trong cuộc họp, chúng tôi thảo luận về dự án tiếp theo.",
      "audio": "/english/sentences/work/49.mp3"
    },
    {
      "english": "In the meeting, we discussed customer feedback.",
      "vietnamese": "Trong cuộc họp, chúng tôi thảo luận về phản hồi của khách hàng.",
      "audio": "/english/sentences/work/50.mp3"
    }
  ],
  "health": [
    {
      "english": "I try to walk for thirty minutes every day.",
      "vietnamese": "Tôi cố gắng đi bộ trong ba mươi phút mỗi ngày.",
      "audio": "/english/sentences/health/01.mp3"
    },
    {
      "english": "I try to walk for twenty minutes every day.",
      "vietnamese": "Tôi cố gắng đi bộ trong hai mươi phút mỗi ngày.",
      "audio": "/english/sentences/health/02.mp3"
    },
    {
      "english": "I try to walk for an hour every day.",
      "vietnamese": "Tôi cố gắng đi bộ trong một giờ mỗi ngày.",
      "audio": "/english/sentences/health/03.mp3"
    },
    {
      "english": "I try to walk for forty-five minutes every day.",
      "vietnamese": "Tôi cố gắng đi bộ trong bốn mươi lăm phút mỗi ngày.",
      "audio": "/english/sentences/health/04.mp3"
    },
    {
      "english": "I try to walk for ten minutes every day.",
      "vietnamese": "Tôi cố gắng đi bộ trong mười phút mỗi ngày.",
      "audio": "/english/sentences/health/05.mp3"
    },
    {
      "english": "I sleep for seven hours every night.",
      "vietnamese": "Tôi ngủ bảy tiếng mỗi đêm.",
      "audio": "/english/sentences/health/06.mp3"
    },
    {
      "english": "I sleep for eight hours every night.",
      "vietnamese": "Tôi ngủ tám tiếng mỗi đêm.",
      "audio": "/english/sentences/health/07.mp3"
    },
    {
      "english": "I sleep for six hours every night.",
      "vietnamese": "Tôi ngủ sáu tiếng mỗi đêm.",
      "audio": "/english/sentences/health/08.mp3"
    },
    {
      "english": "I sleep for nine hours every night.",
      "vietnamese": "Tôi ngủ chín tiếng mỗi đêm.",
      "audio": "/english/sentences/health/09.mp3"
    },
    {
      "english": "I sleep for seven and a half hours every night.",
      "vietnamese": "Tôi ngủ bảy tiếng rưỡi mỗi đêm.",
      "audio": "/english/sentences/health/10.mp3"
    },
    {
      "english": "For a healthy meal, I eat fresh vegetables.",
      "vietnamese": "Để có bữa ăn lành mạnh, tôi ăn rau tươi.",
      "audio": "/english/sentences/health/11.mp3"
    },
    {
      "english": "For a healthy meal, I eat fruit and yogurt.",
      "vietnamese": "Để có bữa ăn lành mạnh, tôi ăn trái cây và sữa chua.",
      "audio": "/english/sentences/health/12.mp3"
    },
    {
      "english": "For a healthy meal, I eat grilled fish.",
      "vietnamese": "Để có bữa ăn lành mạnh, tôi ăn cá nướng.",
      "audio": "/english/sentences/health/13.mp3"
    },
    {
      "english": "For a healthy meal, I eat brown rice and beans.",
      "vietnamese": "Để có bữa ăn lành mạnh, tôi ăn gạo lứt và đậu.",
      "audio": "/english/sentences/health/14.mp3"
    },
    {
      "english": "For a healthy meal, I eat a salad with chicken.",
      "vietnamese": "Để có bữa ăn lành mạnh, tôi ăn salad với thịt gà.",
      "audio": "/english/sentences/health/15.mp3"
    },
    {
      "english": "I drink two litres of water every day.",
      "vietnamese": "Tôi uống hai lít nước mỗi ngày.",
      "audio": "/english/sentences/health/16.mp3"
    },
    {
      "english": "I drink a glass of milk every day.",
      "vietnamese": "Tôi uống một cốc sữa mỗi ngày.",
      "audio": "/english/sentences/health/17.mp3"
    },
    {
      "english": "I drink green tea every day.",
      "vietnamese": "Tôi uống trà xanh mỗi ngày.",
      "audio": "/english/sentences/health/18.mp3"
    },
    {
      "english": "I drink a cup of coffee every day.",
      "vietnamese": "Tôi uống một tách cà phê mỗi ngày.",
      "audio": "/english/sentences/health/19.mp3"
    },
    {
      "english": "I drink fresh orange juice every day.",
      "vietnamese": "Tôi uống nước cam tươi mỗi ngày.",
      "audio": "/english/sentences/health/20.mp3"
    },
    {
      "english": "I feel stronger after exercising.",
      "vietnamese": "Tôi cảm thấy mạnh mẽ hơn sau khi tập thể dục.",
      "audio": "/english/sentences/health/21.mp3"
    },
    {
      "english": "I feel more relaxed after exercising.",
      "vietnamese": "Tôi cảm thấy thư giãn hơn sau khi tập thể dục.",
      "audio": "/english/sentences/health/22.mp3"
    },
    {
      "english": "I feel less stressed after exercising.",
      "vietnamese": "Tôi cảm thấy ít căng thẳng hơn sau khi tập thể dục.",
      "audio": "/english/sentences/health/23.mp3"
    },
    {
      "english": "I feel full of energy after exercising.",
      "vietnamese": "Tôi cảm thấy tràn đầy năng lượng sau khi tập thể dục.",
      "audio": "/english/sentences/health/24.mp3"
    },
    {
      "english": "I feel a little tired after exercising.",
      "vietnamese": "Tôi cảm thấy một chút mệt mỏi sau khi tập thể dục.",
      "audio": "/english/sentences/health/25.mp3"
    },
    {
      "english": "I visit the doctor once a year.",
      "vietnamese": "Tôi đi khám bác sĩ mỗi năm một lần.",
      "audio": "/english/sentences/health/26.mp3"
    },
    {
      "english": "I visit the doctor twice a year.",
      "vietnamese": "Tôi đi khám bác sĩ mỗi năm hai lần.",
      "audio": "/english/sentences/health/27.mp3"
    },
    {
      "english": "I visit the doctor every six months.",
      "vietnamese": "Tôi đi khám bác sĩ sáu tháng một lần.",
      "audio": "/english/sentences/health/28.mp3"
    },
    {
      "english": "I visit the doctor when I feel unwell.",
      "vietnamese": "Tôi đi khám bác sĩ khi tôi thấy không khỏe.",
      "audio": "/english/sentences/health/29.mp3"
    },
    {
      "english": "I visit the doctor for a regular check-up.",
      "vietnamese": "Tôi đi khám bác sĩ để khám sức khỏe định kỳ.",
      "audio": "/english/sentences/health/30.mp3"
    },
    {
      "english": "I avoid staying up late to stay healthy.",
      "vietnamese": "Tôi tránh thức khuya để giữ sức khỏe.",
      "audio": "/english/sentences/health/31.mp3"
    },
    {
      "english": "I avoid eating too much sugar to stay healthy.",
      "vietnamese": "Tôi tránh ăn quá nhiều đường để giữ sức khỏe.",
      "audio": "/english/sentences/health/32.mp3"
    },
    {
      "english": "I avoid smoking to stay healthy.",
      "vietnamese": "Tôi tránh hút thuốc để giữ sức khỏe.",
      "audio": "/english/sentences/health/33.mp3"
    },
    {
      "english": "I avoid skipping breakfast to stay healthy.",
      "vietnamese": "Tôi tránh bỏ bữa sáng để giữ sức khỏe.",
      "audio": "/english/sentences/health/34.mp3"
    },
    {
      "english": "I avoid sitting all day to stay healthy.",
      "vietnamese": "Tôi tránh ngồi cả ngày để giữ sức khỏe.",
      "audio": "/english/sentences/health/35.mp3"
    },
    {
      "english": "I stretch my body for five minutes after waking up.",
      "vietnamese": "Tôi kéo giãn cơ thể trong năm phút sau khi thức dậy.",
      "audio": "/english/sentences/health/36.mp3"
    },
    {
      "english": "I stretch my body for ten minutes after waking up.",
      "vietnamese": "Tôi kéo giãn cơ thể trong mười phút sau khi thức dậy.",
      "audio": "/english/sentences/health/37.mp3"
    },
    {
      "english": "I stretch my body for fifteen minutes after waking up.",
      "vietnamese": "Tôi kéo giãn cơ thể trong mười lăm phút sau khi thức dậy.",
      "audio": "/english/sentences/health/38.mp3"
    },
    {
      "english": "I stretch my body for a few minutes after waking up.",
      "vietnamese": "Tôi kéo giãn cơ thể trong vài phút sau khi thức dậy.",
      "audio": "/english/sentences/health/39.mp3"
    },
    {
      "english": "I stretch my body for three minutes after waking up.",
      "vietnamese": "Tôi kéo giãn cơ thể trong ba phút sau khi thức dậy.",
      "audio": "/english/sentences/health/40.mp3"
    },
    {
      "english": "My friend advised me to drink more water.",
      "vietnamese": "Bạn tôi khuyên tôi uống thêm nước.",
      "audio": "/english/sentences/health/41.mp3"
    },
    {
      "english": "My friend advised me to get more sleep.",
      "vietnamese": "Bạn tôi khuyên tôi ngủ nhiều hơn.",
      "audio": "/english/sentences/health/42.mp3"
    },
    {
      "english": "My friend advised me to take a short break.",
      "vietnamese": "Bạn tôi khuyên tôi nghỉ một chút.",
      "audio": "/english/sentences/health/43.mp3"
    },
    {
      "english": "My friend advised me to eat more vegetables.",
      "vietnamese": "Bạn tôi khuyên tôi ăn nhiều rau hơn.",
      "audio": "/english/sentences/health/44.mp3"
    },
    {
      "english": "My friend advised me to exercise three times a week.",
      "vietnamese": "Bạn tôi khuyên tôi tập thể dục ba lần một tuần.",
      "audio": "/english/sentences/health/45.mp3"
    },
    {
      "english": "If I feel unwell, I rest at home.",
      "vietnamese": "Nếu tôi thấy không khỏe, tôi nghỉ ngơi ở nhà.",
      "audio": "/english/sentences/health/46.mp3"
    },
    {
      "english": "If I feel unwell, I drink some warm water.",
      "vietnamese": "Nếu tôi thấy không khỏe, tôi uống chút nước ấm.",
      "audio": "/english/sentences/health/47.mp3"
    },
    {
      "english": "If I feel unwell, I call my doctor.",
      "vietnamese": "Nếu tôi thấy không khỏe, tôi gọi cho bác sĩ.",
      "audio": "/english/sentences/health/48.mp3"
    },
    {
      "english": "If I feel unwell, I take my temperature.",
      "vietnamese": "Nếu tôi thấy không khỏe, tôi đo nhiệt độ.",
      "audio": "/english/sentences/health/49.mp3"
    },
    {
      "english": "If I feel unwell, I get some sleep.",
      "vietnamese": "Nếu tôi thấy không khỏe, tôi ngủ một chút.",
      "audio": "/english/sentences/health/50.mp3"
    }
  ],
  "travel-plan": [
    {
      "english": "Before the trip, I book the hotel.",
      "vietnamese": "Trước chuyến đi, tôi đặt khách sạn.",
      "audio": "/english/sentences/travel-plan/01.mp3"
    },
    {
      "english": "Before the trip, I compare prices.",
      "vietnamese": "Trước chuyến đi, tôi so sánh giá.",
      "audio": "/english/sentences/travel-plan/02.mp3"
    },
    {
      "english": "Before the trip, I make a list of places to visit.",
      "vietnamese": "Trước chuyến đi, tôi lập danh sách địa điểm tham quan.",
      "audio": "/english/sentences/travel-plan/03.mp3"
    },
    {
      "english": "Before the trip, I check my passport.",
      "vietnamese": "Trước chuyến đi, tôi kiểm tra hộ chiếu.",
      "audio": "/english/sentences/travel-plan/04.mp3"
    },
    {
      "english": "Before the trip, I buy travel insurance.",
      "vietnamese": "Trước chuyến đi, tôi mua bảo hiểm du lịch.",
      "audio": "/english/sentences/travel-plan/05.mp3"
    },
    {
      "english": "We plan to stay in Hanoi for three days.",
      "vietnamese": "Chúng tôi dự định ở lại Hà Nội trong ba ngày.",
      "audio": "/english/sentences/travel-plan/06.mp3"
    },
    {
      "english": "We plan to stay in Da Nang for five days.",
      "vietnamese": "Chúng tôi dự định ở lại Đà Nẵng trong năm ngày.",
      "audio": "/english/sentences/travel-plan/07.mp3"
    },
    {
      "english": "We plan to stay in Ho Chi Minh City for a week.",
      "vietnamese": "Chúng tôi dự định ở lại Thành phố Hồ Chí Minh trong một tuần.",
      "audio": "/english/sentences/travel-plan/08.mp3"
    },
    {
      "english": "We plan to stay in Hue for two nights.",
      "vietnamese": "Chúng tôi dự định ở lại Huế trong hai đêm.",
      "audio": "/english/sentences/travel-plan/09.mp3"
    },
    {
      "english": "We plan to stay in Da Lat for four days.",
      "vietnamese": "Chúng tôi dự định ở lại Đà Lạt trong bốn ngày.",
      "audio": "/english/sentences/travel-plan/10.mp3"
    },
    {
      "english": "The best way to get there is by train.",
      "vietnamese": "Cách tốt nhất để đến đó là bằng tàu hỏa.",
      "audio": "/english/sentences/travel-plan/11.mp3"
    },
    {
      "english": "The best way to get there is by plane.",
      "vietnamese": "Cách tốt nhất để đến đó là bằng máy bay.",
      "audio": "/english/sentences/travel-plan/12.mp3"
    },
    {
      "english": "The best way to get there is by bus.",
      "vietnamese": "Cách tốt nhất để đến đó là bằng xe buýt.",
      "audio": "/english/sentences/travel-plan/13.mp3"
    },
    {
      "english": "The best way to get there is by taxi.",
      "vietnamese": "Cách tốt nhất để đến đó là bằng taxi.",
      "audio": "/english/sentences/travel-plan/14.mp3"
    },
    {
      "english": "The best way to get there is on foot.",
      "vietnamese": "Cách tốt nhất để đến đó là đi bộ.",
      "audio": "/english/sentences/travel-plan/15.mp3"
    },
    {
      "english": "I booked a room with a sea view.",
      "vietnamese": "Tôi đã đặt một phòng có hướng nhìn ra biển.",
      "audio": "/english/sentences/travel-plan/16.mp3"
    },
    {
      "english": "I booked a room with a balcony.",
      "vietnamese": "Tôi đã đặt một phòng có ban công.",
      "audio": "/english/sentences/travel-plan/17.mp3"
    },
    {
      "english": "I booked a room with free breakfast.",
      "vietnamese": "Tôi đã đặt một phòng có bữa sáng miễn phí.",
      "audio": "/english/sentences/travel-plan/18.mp3"
    },
    {
      "english": "I booked a room with a double bed.",
      "vietnamese": "Tôi đã đặt một phòng có giường đôi.",
      "audio": "/english/sentences/travel-plan/19.mp3"
    },
    {
      "english": "I booked a room with air conditioning.",
      "vietnamese": "Tôi đã đặt một phòng có điều hòa.",
      "audio": "/english/sentences/travel-plan/20.mp3"
    },
    {
      "english": "The total cost of the trip is two million dong.",
      "vietnamese": "Tổng chi phí chuyến đi là hai triệu đồng.",
      "audio": "/english/sentences/travel-plan/21.mp3"
    },
    {
      "english": "The total cost of the trip is three million dong.",
      "vietnamese": "Tổng chi phí chuyến đi là ba triệu đồng.",
      "audio": "/english/sentences/travel-plan/22.mp3"
    },
    {
      "english": "The total cost of the trip is five million dong.",
      "vietnamese": "Tổng chi phí chuyến đi là năm triệu đồng.",
      "audio": "/english/sentences/travel-plan/23.mp3"
    },
    {
      "english": "The total cost of the trip is eight million dong.",
      "vietnamese": "Tổng chi phí chuyến đi là tám triệu đồng.",
      "audio": "/english/sentences/travel-plan/24.mp3"
    },
    {
      "english": "The total cost of the trip is ten million dong.",
      "vietnamese": "Tổng chi phí chuyến đi là mười triệu đồng.",
      "audio": "/english/sentences/travel-plan/25.mp3"
    },
    {
      "english": "I will pack comfortable shoes for the trip.",
      "vietnamese": "Tôi sẽ mang theo giày thoải mái cho chuyến đi.",
      "audio": "/english/sentences/travel-plan/26.mp3"
    },
    {
      "english": "I will pack a light jacket for the trip.",
      "vietnamese": "Tôi sẽ mang theo một chiếc áo khoác mỏng cho chuyến đi.",
      "audio": "/english/sentences/travel-plan/27.mp3"
    },
    {
      "english": "I will pack a power bank for the trip.",
      "vietnamese": "Tôi sẽ mang theo một viên pin dự phòng cho chuyến đi.",
      "audio": "/english/sentences/travel-plan/28.mp3"
    },
    {
      "english": "I will pack my camera for the trip.",
      "vietnamese": "Tôi sẽ mang theo máy ảnh của tôi cho chuyến đi.",
      "audio": "/english/sentences/travel-plan/29.mp3"
    },
    {
      "english": "I will pack a small first-aid kit for the trip.",
      "vietnamese": "Tôi sẽ mang theo một bộ y tế nhỏ cho chuyến đi.",
      "audio": "/english/sentences/travel-plan/30.mp3"
    },
    {
      "english": "We want to visit the old town first.",
      "vietnamese": "Chúng tôi muốn ghé thăm phố cổ trước tiên.",
      "audio": "/english/sentences/travel-plan/31.mp3"
    },
    {
      "english": "We want to visit the museum first.",
      "vietnamese": "Chúng tôi muốn ghé thăm bảo tàng trước tiên.",
      "audio": "/english/sentences/travel-plan/32.mp3"
    },
    {
      "english": "We want to visit the famous market first.",
      "vietnamese": "Chúng tôi muốn ghé thăm khu chợ nổi tiếng trước tiên.",
      "audio": "/english/sentences/travel-plan/33.mp3"
    },
    {
      "english": "We want to visit the beach first.",
      "vietnamese": "Chúng tôi muốn ghé thăm bãi biển trước tiên.",
      "audio": "/english/sentences/travel-plan/34.mp3"
    },
    {
      "english": "We want to visit the national park first.",
      "vietnamese": "Chúng tôi muốn ghé thăm vườn quốc gia trước tiên.",
      "audio": "/english/sentences/travel-plan/35.mp3"
    },
    {
      "english": "I save money for the trip by eating at home.",
      "vietnamese": "Tôi tiết kiệm tiền cho chuyến đi bằng cách ăn ở nhà.",
      "audio": "/english/sentences/travel-plan/36.mp3"
    },
    {
      "english": "I save money for the trip by taking the bus.",
      "vietnamese": "Tôi tiết kiệm tiền cho chuyến đi bằng cách đi xe buýt.",
      "audio": "/english/sentences/travel-plan/37.mp3"
    },
    {
      "english": "I save money for the trip by cancelling unused subscriptions.",
      "vietnamese": "Tôi tiết kiệm tiền cho chuyến đi bằng cách hủy các gói đăng ký không dùng.",
      "audio": "/english/sentences/travel-plan/38.mp3"
    },
    {
      "english": "I save money for the trip by working extra hours.",
      "vietnamese": "Tôi tiết kiệm tiền cho chuyến đi bằng cách làm thêm giờ.",
      "audio": "/english/sentences/travel-plan/39.mp3"
    },
    {
      "english": "I save money for the trip by selling old things.",
      "vietnamese": "Tôi tiết kiệm tiền cho chuyến đi bằng cách bán đồ cũ.",
      "audio": "/english/sentences/travel-plan/40.mp3"
    },
    {
      "english": "Our flight departs from Hanoi at seven in the morning.",
      "vietnamese": "Chuyến bay của chúng tôi khởi hành từ Hà Nội lúc bảy giờ sáng.",
      "audio": "/english/sentences/travel-plan/41.mp3"
    },
    {
      "english": "Our flight departs from Ho Chi Minh City at ten thirty.",
      "vietnamese": "Chuyến bay của chúng tôi khởi hành từ Thành phố Hồ Chí Minh lúc mười giờ ba mươi.",
      "audio": "/english/sentences/travel-plan/42.mp3"
    },
    {
      "english": "Our flight departs from Da Nang at noon.",
      "vietnamese": "Chuyến bay của chúng tôi khởi hành từ Đà Nẵng lúc buổi trưa.",
      "audio": "/english/sentences/travel-plan/43.mp3"
    },
    {
      "english": "Our flight departs from Hue at three in the afternoon.",
      "vietnamese": "Chuyến bay của chúng tôi khởi hành từ Huế lúc ba giờ chiều.",
      "audio": "/english/sentences/travel-plan/44.mp3"
    },
    {
      "english": "Our flight departs from Phu Quoc at six in the evening.",
      "vietnamese": "Chuyến bay của chúng tôi khởi hành từ Phú Quốc lúc sáu giờ tối.",
      "audio": "/english/sentences/travel-plan/45.mp3"
    },
    {
      "english": "After the trip, I usually share photos with friends.",
      "vietnamese": "Sau chuyến đi, tôi thường chia sẻ ảnh với bạn bè.",
      "audio": "/english/sentences/travel-plan/46.mp3"
    },
    {
      "english": "After the trip, I usually write a travel diary.",
      "vietnamese": "Sau chuyến đi, tôi thường viết nhật ký du lịch.",
      "audio": "/english/sentences/travel-plan/47.mp3"
    },
    {
      "english": "After the trip, I usually put my photos in an album.",
      "vietnamese": "Sau chuyến đi, tôi thường xếp ảnh vào album.",
      "audio": "/english/sentences/travel-plan/48.mp3"
    },
    {
      "english": "After the trip, I usually plan the next trip.",
      "vietnamese": "Sau chuyến đi, tôi thường lên kế hoạch cho chuyến đi tiếp theo.",
      "audio": "/english/sentences/travel-plan/49.mp3"
    },
    {
      "english": "After the trip, I usually rest for a day.",
      "vietnamese": "Sau chuyến đi, tôi thường nghỉ ngơi một ngày.",
      "audio": "/english/sentences/travel-plan/50.mp3"
    }
  ],
  "environment": [
    {
      "english": "We can reduce waste by reusing shopping bags.",
      "vietnamese": "Chúng ta có thể giảm rác thải bằng cách tái sử dụng túi đi chợ.",
      "audio": "/english/sentences/environment/01.mp3"
    },
    {
      "english": "We can reduce waste by recycling paper and plastic.",
      "vietnamese": "Chúng ta có thể giảm rác thải bằng cách tái chế giấy và nhựa.",
      "audio": "/english/sentences/environment/02.mp3"
    },
    {
      "english": "We can reduce waste by buying only what we need.",
      "vietnamese": "Chúng ta có thể giảm rác thải bằng cách chỉ mua những gì cần thiết.",
      "audio": "/english/sentences/environment/03.mp3"
    },
    {
      "english": "We can reduce waste by composting food scraps.",
      "vietnamese": "Chúng ta có thể giảm rác thải bằng cách ủ phân từ rác thải thực phẩm.",
      "audio": "/english/sentences/environment/04.mp3"
    },
    {
      "english": "We can reduce waste by repairing broken items.",
      "vietnamese": "Chúng ta có thể giảm rác thải bằng cách sửa chữa đồ bị hỏng.",
      "audio": "/english/sentences/environment/05.mp3"
    },
    {
      "english": "Many cities are trying to improve public transport.",
      "vietnamese": "Nhiều thành phố đang cố gắng cải thiện giao thông công cộng.",
      "audio": "/english/sentences/environment/06.mp3"
    },
    {
      "english": "Many cities are trying to improve air quality.",
      "vietnamese": "Nhiều thành phố đang cố gắng cải thiện chất lượng không khí.",
      "audio": "/english/sentences/environment/07.mp3"
    },
    {
      "english": "Many cities are trying to improve waste collection.",
      "vietnamese": "Nhiều thành phố đang cố gắng cải thiện thu gom rác thải.",
      "audio": "/english/sentences/environment/08.mp3"
    },
    {
      "english": "Many cities are trying to improve green spaces.",
      "vietnamese": "Nhiều thành phố đang cố gắng cải thiện không gian xanh.",
      "audio": "/english/sentences/environment/09.mp3"
    },
    {
      "english": "Many cities are trying to improve water management.",
      "vietnamese": "Nhiều thành phố đang cố gắng cải thiện quản lý nước.",
      "audio": "/english/sentences/environment/10.mp3"
    },
    {
      "english": "Cycling to work helps reduce traffic congestion.",
      "vietnamese": "Đi xe đạp đi làm giúp giảm ùn tắc giao thông.",
      "audio": "/english/sentences/environment/11.mp3"
    },
    {
      "english": "Cycling to work helps reduce air pollution.",
      "vietnamese": "Đi xe đạp đi làm giúp giảm ô nhiễm không khí.",
      "audio": "/english/sentences/environment/12.mp3"
    },
    {
      "english": "Cycling to work helps reduce fuel use.",
      "vietnamese": "Đi xe đạp đi làm giúp giảm tiêu thụ nhiên liệu.",
      "audio": "/english/sentences/environment/13.mp3"
    },
    {
      "english": "Cycling to work helps reduce carbon emissions.",
      "vietnamese": "Đi xe đạp đi làm giúp giảm phát thải carbon.",
      "audio": "/english/sentences/environment/14.mp3"
    },
    {
      "english": "Cycling to work helps reduce noise pollution.",
      "vietnamese": "Đi xe đạp đi làm giúp giảm ô nhiễm tiếng ồn.",
      "audio": "/english/sentences/environment/15.mp3"
    },
    {
      "english": "Small changes can make a real difference when millions of people take part.",
      "vietnamese": "Những thay đổi nhỏ có thể tạo ra khác biệt thực sự khi hàng triệu người tham gia.",
      "audio": "/english/sentences/environment/16.mp3"
    },
    {
      "english": "Small changes can make a real difference when everyone does their part.",
      "vietnamese": "Những thay đổi nhỏ có thể tạo ra khác biệt thực sự khi mọi người đều làm phần việc của mình.",
      "audio": "/english/sentences/environment/17.mp3"
    },
    {
      "english": "Small changes can make a real difference when communities work together.",
      "vietnamese": "Những thay đổi nhỏ có thể tạo ra khác biệt thực sự khi các cộng đồng cùng hợp tác.",
      "audio": "/english/sentences/environment/18.mp3"
    },
    {
      "english": "Small changes can make a real difference when governments support local projects.",
      "vietnamese": "Những thay đổi nhỏ có thể tạo ra khác biệt thực sự khi chính phủ hỗ trợ các dự án địa phương.",
      "audio": "/english/sentences/environment/19.mp3"
    },
    {
      "english": "Small changes can make a real difference when young people lead the way.",
      "vietnamese": "Những thay đổi nhỏ có thể tạo ra khác biệt thực sự khi giới trẻ tiên phong.",
      "audio": "/english/sentences/environment/20.mp3"
    },
    {
      "english": "The government should invest more in renewable energy.",
      "vietnamese": "Chính phủ nên đầu tư nhiều hơn vào năng lượng tái tạo.",
      "audio": "/english/sentences/environment/21.mp3"
    },
    {
      "english": "The government should invest more in public transport.",
      "vietnamese": "Chính phủ nên đầu tư nhiều hơn vào giao thông công cộng.",
      "audio": "/english/sentences/environment/22.mp3"
    },
    {
      "english": "The government should invest more in recycling facilities.",
      "vietnamese": "Chính phủ nên đầu tư nhiều hơn vào các cơ sở tái chế.",
      "audio": "/english/sentences/environment/23.mp3"
    },
    {
      "english": "The government should invest more in environmental education.",
      "vietnamese": "Chính phủ nên đầu tư nhiều hơn vào giáo dục môi trường.",
      "audio": "/english/sentences/environment/24.mp3"
    },
    {
      "english": "The government should invest more in green technology.",
      "vietnamese": "Chính phủ nên đầu tư nhiều hơn vào công nghệ xanh.",
      "audio": "/english/sentences/environment/25.mp3"
    },
    {
      "english": "Our school has started a project to plant more trees.",
      "vietnamese": "Trường của chúng tôi đã bắt đầu một dự án để trồng thêm cây xanh.",
      "audio": "/english/sentences/environment/26.mp3"
    },
    {
      "english": "Our school has started a project to collect used batteries.",
      "vietnamese": "Trường của chúng tôi đã bắt đầu một dự án để thu gom pin đã qua sử dụng.",
      "audio": "/english/sentences/environment/27.mp3"
    },
    {
      "english": "Our school has started a project to reduce plastic at the canteen.",
      "vietnamese": "Trường của chúng tôi đã bắt đầu một dự án để giảm nhựa ở căng tin.",
      "audio": "/english/sentences/environment/28.mp3"
    },
    {
      "english": "Our school has started a project to save water in the toilets.",
      "vietnamese": "Trường của chúng tôi đã bắt đầu một dự án để tiết kiệm nước trong nhà vệ sinh.",
      "audio": "/english/sentences/environment/29.mp3"
    },
    {
      "english": "Our school has started a project to organise a recycling day.",
      "vietnamese": "Trường của chúng tôi đã bắt đầu một dự án để tổ chức ngày tái chế.",
      "audio": "/english/sentences/environment/30.mp3"
    },
    {
      "english": "We should turn off unused lights instead of wasting resources.",
      "vietnamese": "Chúng ta nên tắt đèn khi không dùng thay vì lãng phí tài nguyên.",
      "audio": "/english/sentences/environment/31.mp3"
    },
    {
      "english": "We should use both sides of the paper instead of wasting resources.",
      "vietnamese": "Chúng ta nên dùng cả hai mặt giấy thay vì lãng phí tài nguyên.",
      "audio": "/english/sentences/environment/32.mp3"
    },
    {
      "english": "We should bring a reusable bottle instead of wasting resources.",
      "vietnamese": "Chúng ta nên mang theo bình nước tái sử dụng thay vì lãng phí tài nguyên.",
      "audio": "/english/sentences/environment/33.mp3"
    },
    {
      "english": "We should share rides with friends instead of wasting resources.",
      "vietnamese": "Chúng ta nên đi chung xe với bạn bè thay vì lãng phí tài nguyên.",
      "audio": "/english/sentences/environment/34.mp3"
    },
    {
      "english": "We should buy local products instead of wasting resources.",
      "vietnamese": "Chúng ta nên mua sản phẩm địa phương thay vì lãng phí tài nguyên.",
      "audio": "/english/sentences/environment/35.mp3"
    },
    {
      "english": "If we cut down fewer trees, there will be cleaner air.",
      "vietnamese": "Nếu chúng ta chặt ít cây hơn, sẽ có không khí sạch hơn.",
      "audio": "/english/sentences/environment/36.mp3"
    },
    {
      "english": "If we cut down fewer trees, there will be more homes for wildlife.",
      "vietnamese": "Nếu chúng ta chặt ít cây hơn, sẽ có nhiều nơi sống hơn cho động vật hoang dã.",
      "audio": "/english/sentences/environment/37.mp3"
    },
    {
      "english": "If we cut down fewer trees, there will be less soil erosion.",
      "vietnamese": "Nếu chúng ta chặt ít cây hơn, sẽ có ít xói mòn đất hơn.",
      "audio": "/english/sentences/environment/38.mp3"
    },
    {
      "english": "If we cut down fewer trees, there will be more shade in summer.",
      "vietnamese": "Nếu chúng ta chặt ít cây hơn, sẽ có nhiều bóng mát hơn vào mùa hè.",
      "audio": "/english/sentences/environment/39.mp3"
    },
    {
      "english": "If we cut down fewer trees, there will be better protection against floods.",
      "vietnamese": "Nếu chúng ta chặt ít cây hơn, sẽ có bảo vệ tốt hơn trước lũ lụt.",
      "audio": "/english/sentences/environment/40.mp3"
    },
    {
      "english": "Buying local food can help reduce transport emissions.",
      "vietnamese": "Mua thực phẩm địa phương có thể giúp giảm phát thải từ vận chuyển.",
      "audio": "/english/sentences/environment/41.mp3"
    },
    {
      "english": "Buying local food can help support local farmers.",
      "vietnamese": "Mua thực phẩm địa phương có thể giúp hỗ trợ nông dân địa phương.",
      "audio": "/english/sentences/environment/42.mp3"
    },
    {
      "english": "Buying local food can help keep food fresher.",
      "vietnamese": "Mua thực phẩm địa phương có thể giúp giữ thực phẩm tươi hơn.",
      "audio": "/english/sentences/environment/43.mp3"
    },
    {
      "english": "Buying local food can help reduce packaging waste.",
      "vietnamese": "Mua thực phẩm địa phương có thể giúp giảm rác thải bao bì.",
      "audio": "/english/sentences/environment/44.mp3"
    },
    {
      "english": "Buying local food can help strengthen the local economy.",
      "vietnamese": "Mua thực phẩm địa phương có thể giúp củng cố nền kinh tế địa phương.",
      "audio": "/english/sentences/environment/45.mp3"
    },
    {
      "english": "Everyone can protect the environment by saving water.",
      "vietnamese": "Mọi người có thể bảo vệ môi trường bằng cách tiết kiệm nước.",
      "audio": "/english/sentences/environment/46.mp3"
    },
    {
      "english": "Everyone can protect the environment by sorting waste properly.",
      "vietnamese": "Mọi người có thể bảo vệ môi trường bằng cách phân loại rác đúng cách.",
      "audio": "/english/sentences/environment/47.mp3"
    },
    {
      "english": "Everyone can protect the environment by avoiding single-use plastic.",
      "vietnamese": "Mọi người có thể bảo vệ môi trường bằng cách tránh nhựa dùng một lần.",
      "audio": "/english/sentences/environment/48.mp3"
    },
    {
      "english": "Everyone can protect the environment by walking or cycling more.",
      "vietnamese": "Mọi người có thể bảo vệ môi trường bằng cách đi bộ hoặc đạp xe nhiều hơn.",
      "audio": "/english/sentences/environment/49.mp3"
    },
    {
      "english": "Everyone can protect the environment by planting trees in their neighbourhood.",
      "vietnamese": "Mọi người có thể bảo vệ môi trường bằng cách trồng cây trong khu phố của mình.",
      "audio": "/english/sentences/environment/50.mp3"
    }
  ],
  "technology": [
    {
      "english": "Technology has changed the way we learn and communicate.",
      "vietnamese": "Công nghệ đã thay đổi cách chúng ta học tập và giao tiếp.",
      "audio": "/english/sentences/technology/01.mp3"
    },
    {
      "english": "Technology has changed the way we work and collaborate.",
      "vietnamese": "Công nghệ đã thay đổi cách chúng ta làm việc và cộng tác.",
      "audio": "/english/sentences/technology/02.mp3"
    },
    {
      "english": "Technology has changed the way we shop for everyday items.",
      "vietnamese": "Công nghệ đã thay đổi cách chúng ta mua sắm đồ dùng hằng ngày.",
      "audio": "/english/sentences/technology/03.mp3"
    },
    {
      "english": "Technology has changed the way we access news and information.",
      "vietnamese": "Công nghệ đã thay đổi cách chúng ta tiếp cận tin tức và thông tin.",
      "audio": "/english/sentences/technology/04.mp3"
    },
    {
      "english": "Technology has changed the way we take care of our health.",
      "vietnamese": "Công nghệ đã thay đổi cách chúng ta chăm sóc sức khỏe.",
      "audio": "/english/sentences/technology/05.mp3"
    },
    {
      "english": "Online courses allow people to study at their own pace.",
      "vietnamese": "Các khóa học trực tuyến cho phép mọi người học theo tốc độ của riêng mình.",
      "audio": "/english/sentences/technology/06.mp3"
    },
    {
      "english": "Online courses allow people to learn from anywhere in the world.",
      "vietnamese": "Các khóa học trực tuyến cho phép mọi người học từ bất kỳ đâu trên thế giới.",
      "audio": "/english/sentences/technology/07.mp3"
    },
    {
      "english": "Online courses allow people to review lessons as often as they need.",
      "vietnamese": "Các khóa học trực tuyến cho phép mọi người ôn lại bài học nhiều lần nếu cần.",
      "audio": "/english/sentences/technology/08.mp3"
    },
    {
      "english": "Online courses allow people to develop new skills at home.",
      "vietnamese": "Các khóa học trực tuyến cho phép mọi người phát triển kỹ năng mới tại nhà.",
      "audio": "/english/sentences/technology/09.mp3"
    },
    {
      "english": "Online courses allow people to connect with teachers online.",
      "vietnamese": "Các khóa học trực tuyến cho phép mọi người kết nối với giáo viên trực tuyến.",
      "audio": "/english/sentences/technology/10.mp3"
    },
    {
      "english": "Video calls help us stay in touch with family.",
      "vietnamese": "Cuộc gọi video giúp chúng ta giữ liên lạc với gia đình.",
      "audio": "/english/sentences/technology/11.mp3"
    },
    {
      "english": "Video calls help us attend meetings remotely.",
      "vietnamese": "Cuộc gọi video giúp chúng ta tham dự cuộc họp từ xa.",
      "audio": "/english/sentences/technology/12.mp3"
    },
    {
      "english": "Video calls help us work with colleagues abroad.",
      "vietnamese": "Cuộc gọi video giúp chúng ta làm việc với đồng nghiệp ở nước ngoài.",
      "audio": "/english/sentences/technology/13.mp3"
    },
    {
      "english": "Video calls help us celebrate special occasions together.",
      "vietnamese": "Cuộc gọi video giúp chúng ta kỷ niệm những dịp đặc biệt cùng nhau.",
      "audio": "/english/sentences/technology/14.mp3"
    },
    {
      "english": "Video calls help us support friends who live far away.",
      "vietnamese": "Cuộc gọi video giúp chúng ta hỗ trợ bạn bè sống xa.",
      "audio": "/english/sentences/technology/15.mp3"
    },
    {
      "english": "I use my phone to check the weather.",
      "vietnamese": "Tôi dùng điện thoại để kiểm tra thời tiết.",
      "audio": "/english/sentences/technology/16.mp3"
    },
    {
      "english": "I use my phone to pay for my shopping.",
      "vietnamese": "Tôi dùng điện thoại để thanh toán khi mua sắm.",
      "audio": "/english/sentences/technology/17.mp3"
    },
    {
      "english": "I use my phone to take notes in class.",
      "vietnamese": "Tôi dùng điện thoại để ghi chú trong lớp.",
      "audio": "/english/sentences/technology/18.mp3"
    },
    {
      "english": "I use my phone to find directions to a new place.",
      "vietnamese": "Tôi dùng điện thoại để tìm đường đến một nơi mới.",
      "audio": "/english/sentences/technology/19.mp3"
    },
    {
      "english": "I use my phone to call my family.",
      "vietnamese": "Tôi dùng điện thoại để gọi cho gia đình.",
      "audio": "/english/sentences/technology/20.mp3"
    },
    {
      "english": "One advantage of online learning is greater flexibility.",
      "vietnamese": "Một lợi thế của việc học trực tuyến là sự linh hoạt hơn.",
      "audio": "/english/sentences/technology/21.mp3"
    },
    {
      "english": "One advantage of online learning is lower costs.",
      "vietnamese": "Một lợi thế của việc học trực tuyến là chi phí thấp hơn.",
      "audio": "/english/sentences/technology/22.mp3"
    },
    {
      "english": "One advantage of online learning is access to many resources.",
      "vietnamese": "Một lợi thế của việc học trực tuyến là tiếp cận nhiều tài nguyên.",
      "audio": "/english/sentences/technology/23.mp3"
    },
    {
      "english": "One advantage of online learning is the ability to learn at home.",
      "vietnamese": "Một lợi thế của việc học trực tuyến là khả năng học tại nhà.",
      "audio": "/english/sentences/technology/24.mp3"
    },
    {
      "english": "One advantage of online learning is a wider choice of courses.",
      "vietnamese": "Một lợi thế của việc học trực tuyến là nhiều lựa chọn khóa học hơn.",
      "audio": "/english/sentences/technology/25.mp3"
    },
    {
      "english": "Spending too much time online can harm your sleep.",
      "vietnamese": "Dành quá nhiều thời gian trực tuyến có thể gây hại cho giấc ngủ.",
      "audio": "/english/sentences/technology/26.mp3"
    },
    {
      "english": "Spending too much time online can reduce face-to-face contact.",
      "vietnamese": "Dành quá nhiều thời gian trực tuyến có thể giảm tương tác trực tiếp.",
      "audio": "/english/sentences/technology/27.mp3"
    },
    {
      "english": "Spending too much time online can make it hard to focus.",
      "vietnamese": "Dành quá nhiều thời gian trực tuyến có thể gây khó tập trung.",
      "audio": "/english/sentences/technology/28.mp3"
    },
    {
      "english": "Spending too much time online can cause eye strain.",
      "vietnamese": "Dành quá nhiều thời gian trực tuyến có thể gây mỏi mắt.",
      "audio": "/english/sentences/technology/29.mp3"
    },
    {
      "english": "Spending too much time online can affect your mood.",
      "vietnamese": "Dành quá nhiều thời gian trực tuyến có thể ảnh hưởng đến tâm trạng.",
      "audio": "/english/sentences/technology/30.mp3"
    },
    {
      "english": "I always protect my accounts by using strong passwords.",
      "vietnamese": "Tôi luôn bảo vệ tài khoản của mình bằng cách sử dụng mật khẩu mạnh.",
      "audio": "/english/sentences/technology/31.mp3"
    },
    {
      "english": "I always protect my accounts by enabling two-factor authentication.",
      "vietnamese": "Tôi luôn bảo vệ tài khoản của mình bằng cách bật xác thực hai yếu tố.",
      "audio": "/english/sentences/technology/32.mp3"
    },
    {
      "english": "I always protect my accounts by never sharing my password.",
      "vietnamese": "Tôi luôn bảo vệ tài khoản của mình bằng cách không bao giờ chia sẻ mật khẩu.",
      "audio": "/english/sentences/technology/33.mp3"
    },
    {
      "english": "I always protect my accounts by updating my apps regularly.",
      "vietnamese": "Tôi luôn bảo vệ tài khoản của mình bằng cách cập nhật ứng dụng thường xuyên.",
      "audio": "/english/sentences/technology/34.mp3"
    },
    {
      "english": "I always protect my accounts by checking links before clicking.",
      "vietnamese": "Tôi luôn bảo vệ tài khoản của mình bằng cách kiểm tra liên kết trước khi nhấp.",
      "audio": "/english/sentences/technology/35.mp3"
    },
    {
      "english": "Artificial intelligence is being used to translate languages.",
      "vietnamese": "Trí tuệ nhân tạo đang được sử dụng để dịch ngôn ngữ.",
      "audio": "/english/sentences/technology/36.mp3"
    },
    {
      "english": "Artificial intelligence is being used to detect diseases earlier.",
      "vietnamese": "Trí tuệ nhân tạo đang được sử dụng để phát hiện bệnh sớm hơn.",
      "audio": "/english/sentences/technology/37.mp3"
    },
    {
      "english": "Artificial intelligence is being used to improve traffic systems.",
      "vietnamese": "Trí tuệ nhân tạo đang được sử dụng để cải thiện hệ thống giao thông.",
      "audio": "/english/sentences/technology/38.mp3"
    },
    {
      "english": "Artificial intelligence is being used to personalise learning experiences.",
      "vietnamese": "Trí tuệ nhân tạo đang được sử dụng để cá nhân hóa trải nghiệm học tập.",
      "audio": "/english/sentences/technology/39.mp3"
    },
    {
      "english": "Artificial intelligence is being used to create images and music.",
      "vietnamese": "Trí tuệ nhân tạo đang được sử dụng để tạo hình ảnh và âm nhạc.",
      "audio": "/english/sentences/technology/40.mp3"
    },
    {
      "english": "Before buying a new device, I compare the prices and features.",
      "vietnamese": "Trước khi mua một thiết bị mới, tôi so sánh giá cả và tính năng.",
      "audio": "/english/sentences/technology/41.mp3"
    },
    {
      "english": "Before buying a new device, I compare the battery life.",
      "vietnamese": "Trước khi mua một thiết bị mới, tôi so sánh thời lượng pin.",
      "audio": "/english/sentences/technology/42.mp3"
    },
    {
      "english": "Before buying a new device, I compare customer reviews.",
      "vietnamese": "Trước khi mua một thiết bị mới, tôi so sánh đánh giá của khách hàng.",
      "audio": "/english/sentences/technology/43.mp3"
    },
    {
      "english": "Before buying a new device, I compare the warranty policy.",
      "vietnamese": "Trước khi mua một thiết bị mới, tôi so sánh chính sách bảo hành.",
      "audio": "/english/sentences/technology/44.mp3"
    },
    {
      "english": "Before buying a new device, I compare the security settings.",
      "vietnamese": "Trước khi mua một thiết bị mới, tôi so sánh cài đặt bảo mật.",
      "audio": "/english/sentences/technology/45.mp3"
    },
    {
      "english": "Although technology brings many benefits, we should still spend time outdoors.",
      "vietnamese": "Mặc dù công nghệ mang lại nhiều lợi ích, chúng ta vẫn nên dành thời gian ra ngoài trời.",
      "audio": "/english/sentences/technology/46.mp3"
    },
    {
      "english": "Although technology brings many benefits, we should still talk to people face to face.",
      "vietnamese": "Mặc dù công nghệ mang lại nhiều lợi ích, chúng ta vẫn nên trò chuyện trực tiếp với mọi người.",
      "audio": "/english/sentences/technology/47.mp3"
    },
    {
      "english": "Although technology brings many benefits, we should still take regular breaks from screens.",
      "vietnamese": "Mặc dù công nghệ mang lại nhiều lợi ích, chúng ta vẫn nên nghỉ ngơi thường xuyên khỏi màn hình.",
      "audio": "/english/sentences/technology/48.mp3"
    },
    {
      "english": "Although technology brings many benefits, we should still protect our personal data.",
      "vietnamese": "Mặc dù công nghệ mang lại nhiều lợi ích, chúng ta vẫn nên bảo vệ dữ liệu cá nhân.",
      "audio": "/english/sentences/technology/49.mp3"
    },
    {
      "english": "Although technology brings many benefits, we should still think critically about online information.",
      "vietnamese": "Mặc dù công nghệ mang lại nhiều lợi ích, chúng ta vẫn nên suy nghĩ phản biện về thông tin trực tuyến.",
      "audio": "/english/sentences/technology/50.mp3"
    }
  ],
  "communication": [
    {
      "english": "Effective communication requires clear speaking.",
      "vietnamese": "Giao tiếp hiệu quả đòi hỏi kỹ năng nói rõ ràng.",
      "audio": "/english/sentences/communication/01.mp3"
    },
    {
      "english": "Effective communication requires active listening.",
      "vietnamese": "Giao tiếp hiệu quả đòi hỏi lắng nghe chủ động.",
      "audio": "/english/sentences/communication/02.mp3"
    },
    {
      "english": "Effective communication requires respect for other views.",
      "vietnamese": "Giao tiếp hiệu quả đòi hỏi tôn trọng quan điểm khác.",
      "audio": "/english/sentences/communication/03.mp3"
    },
    {
      "english": "Effective communication requires confidence in expressing ideas.",
      "vietnamese": "Giao tiếp hiệu quả đòi hỏi sự tự tin khi diễn đạt ý tưởng.",
      "audio": "/english/sentences/communication/04.mp3"
    },
    {
      "english": "Effective communication requires careful use of body language.",
      "vietnamese": "Giao tiếp hiệu quả đòi hỏi sử dụng ngôn ngữ cơ thể cẩn thận.",
      "audio": "/english/sentences/communication/05.mp3"
    },
    {
      "english": "A good listener pays attention to the speaker.",
      "vietnamese": "Một người lắng nghe tốt chú ý đến người nói.",
      "audio": "/english/sentences/communication/06.mp3"
    },
    {
      "english": "A good listener asks questions when something is unclear.",
      "vietnamese": "Một người lắng nghe tốt đặt câu hỏi khi có điều gì chưa rõ.",
      "audio": "/english/sentences/communication/07.mp3"
    },
    {
      "english": "A good listener avoids interrupting others.",
      "vietnamese": "Một người lắng nghe tốt tránh ngắt lời người khác.",
      "audio": "/english/sentences/communication/08.mp3"
    },
    {
      "english": "A good listener shows empathy and patience.",
      "vietnamese": "Một người lắng nghe tốt thể hiện sự đồng cảm và kiên nhẫn.",
      "audio": "/english/sentences/communication/09.mp3"
    },
    {
      "english": "A good listener remembers what was said.",
      "vietnamese": "Một người lắng nghe tốt nhớ những gì đã nghe.",
      "audio": "/english/sentences/communication/10.mp3"
    },
    {
      "english": "In a difficult conversation, I try to stay calm and polite.",
      "vietnamese": "Trong một cuộc trò chuyện khó khăn, tôi cố gắng giữ bình tĩnh và lịch sự.",
      "audio": "/english/sentences/communication/11.mp3"
    },
    {
      "english": "In a difficult conversation, I try to understand the other person’s point of view.",
      "vietnamese": "Trong một cuộc trò chuyện khó khăn, tôi cố gắng hiểu quan điểm của người kia.",
      "audio": "/english/sentences/communication/12.mp3"
    },
    {
      "english": "In a difficult conversation, I try to choose my words carefully.",
      "vietnamese": "Trong một cuộc trò chuyện khó khăn, tôi cố gắng chọn từ ngữ cẩn thận.",
      "audio": "/english/sentences/communication/13.mp3"
    },
    {
      "english": "In a difficult conversation, I try to focus on the problem rather than the person.",
      "vietnamese": "Trong một cuộc trò chuyện khó khăn, tôi cố gắng tập trung vào vấn đề thay vì con người.",
      "audio": "/english/sentences/communication/14.mp3"
    },
    {
      "english": "In a difficult conversation, I try to find a solution that works for both sides.",
      "vietnamese": "Trong một cuộc trò chuyện khó khăn, tôi cố gắng tìm giải pháp phù hợp cho cả hai bên.",
      "audio": "/english/sentences/communication/15.mp3"
    },
    {
      "english": "When I disagree with someone, I explain my reasons politely.",
      "vietnamese": "Khi tôi không đồng ý với ai đó, tôi giải thích lý do của mình một cách lịch sự.",
      "audio": "/english/sentences/communication/16.mp3"
    },
    {
      "english": "When I disagree with someone, I listen to their opinion first.",
      "vietnamese": "Khi tôi không đồng ý với ai đó, tôi lắng nghe ý kiến của họ trước.",
      "audio": "/english/sentences/communication/17.mp3"
    },
    {
      "english": "When I disagree with someone, I avoid raising my voice.",
      "vietnamese": "Khi tôi không đồng ý với ai đó, tôi tránh nói to giọng.",
      "audio": "/english/sentences/communication/18.mp3"
    },
    {
      "english": "When I disagree with someone, I suggest a different approach.",
      "vietnamese": "Khi tôi không đồng ý với ai đó, tôi đề xuất một cách tiếp cận khác.",
      "audio": "/english/sentences/communication/19.mp3"
    },
    {
      "english": "When I disagree with someone, I ask a question to understand better.",
      "vietnamese": "Khi tôi không đồng ý với ai đó, tôi đặt câu hỏi để hiểu rõ hơn.",
      "audio": "/english/sentences/communication/20.mp3"
    },
    {
      "english": "Good body language can show interest and respect.",
      "vietnamese": "Ngôn ngữ cơ thể tốt có thể thể hiện sự quan tâm và tôn trọng.",
      "audio": "/english/sentences/communication/21.mp3"
    },
    {
      "english": "Good body language can show confidence.",
      "vietnamese": "Ngôn ngữ cơ thể tốt có thể thể hiện sự tự tin.",
      "audio": "/english/sentences/communication/22.mp3"
    },
    {
      "english": "Good body language can show that you are listening.",
      "vietnamese": "Ngôn ngữ cơ thể tốt có thể thể hiện rằng bạn đang lắng nghe.",
      "audio": "/english/sentences/communication/23.mp3"
    },
    {
      "english": "Good body language can show warmth and openness.",
      "vietnamese": "Ngôn ngữ cơ thể tốt có thể thể hiện sự ấm áp và cởi mở.",
      "audio": "/english/sentences/communication/24.mp3"
    },
    {
      "english": "Good body language can show agreement or understanding.",
      "vietnamese": "Ngôn ngữ cơ thể tốt có thể thể hiện sự đồng ý hoặc thấu hiểu.",
      "audio": "/english/sentences/communication/25.mp3"
    },
    {
      "english": "I usually communicate with my colleagues by email.",
      "vietnamese": "Tôi thường giao tiếp với đồng nghiệp bằng email.",
      "audio": "/english/sentences/communication/26.mp3"
    },
    {
      "english": "I usually communicate with my colleagues by video calls.",
      "vietnamese": "Tôi thường giao tiếp với đồng nghiệp bằng cuộc gọi video.",
      "audio": "/english/sentences/communication/27.mp3"
    },
    {
      "english": "I usually communicate with my colleagues by chat messages.",
      "vietnamese": "Tôi thường giao tiếp với đồng nghiệp bằng tin nhắn.",
      "audio": "/english/sentences/communication/28.mp3"
    },
    {
      "english": "I usually communicate with my colleagues by face-to-face meetings.",
      "vietnamese": "Tôi thường giao tiếp với đồng nghiệp bằng các cuộc họp trực tiếp.",
      "audio": "/english/sentences/communication/29.mp3"
    },
    {
      "english": "I usually communicate with my colleagues by short phone calls.",
      "vietnamese": "Tôi thường giao tiếp với đồng nghiệp bằng những cuộc gọi ngắn.",
      "audio": "/english/sentences/communication/30.mp3"
    },
    {
      "english": "To make my message clear, I use simple language.",
      "vietnamese": "Để truyền đạt thông điệp rõ ràng, tôi dùng ngôn ngữ đơn giản.",
      "audio": "/english/sentences/communication/31.mp3"
    },
    {
      "english": "To make my message clear, I give an example.",
      "vietnamese": "Để truyền đạt thông điệp rõ ràng, tôi đưa ra ví dụ.",
      "audio": "/english/sentences/communication/32.mp3"
    },
    {
      "english": "To make my message clear, I keep to the main point.",
      "vietnamese": "Để truyền đạt thông điệp rõ ràng, tôi đi thẳng vào ý chính.",
      "audio": "/english/sentences/communication/33.mp3"
    },
    {
      "english": "To make my message clear, I repeat the most important information.",
      "vietnamese": "Để truyền đạt thông điệp rõ ràng, tôi nhắc lại thông tin quan trọng nhất.",
      "audio": "/english/sentences/communication/34.mp3"
    },
    {
      "english": "To make my message clear, I ask the listener to confirm.",
      "vietnamese": "Để truyền đạt thông điệp rõ ràng, tôi đề nghị người nghe xác nhận.",
      "audio": "/english/sentences/communication/35.mp3"
    },
    {
      "english": "If I do not understand something, I ask for clarification.",
      "vietnamese": "Nếu tôi không hiểu điều gì, tôi hỏi để làm rõ.",
      "audio": "/english/sentences/communication/36.mp3"
    },
    {
      "english": "If I do not understand something, I repeat it in my own words.",
      "vietnamese": "Nếu tôi không hiểu điều gì, tôi nhắc lại bằng lời của mình.",
      "audio": "/english/sentences/communication/37.mp3"
    },
    {
      "english": "If I do not understand something, I write it down for later.",
      "vietnamese": "Nếu tôi không hiểu điều gì, tôi ghi lại để xem sau.",
      "audio": "/english/sentences/communication/38.mp3"
    },
    {
      "english": "If I do not understand something, I check the meaning with the speaker.",
      "vietnamese": "Nếu tôi không hiểu điều gì, tôi xác nhận ý nghĩa với người nói.",
      "audio": "/english/sentences/communication/39.mp3"
    },
    {
      "english": "If I do not understand something, I take a moment to think before answering.",
      "vietnamese": "Nếu tôi không hiểu điều gì, tôi dành chút thời gian suy nghĩ trước khi trả lời.",
      "audio": "/english/sentences/communication/40.mp3"
    },
    {
      "english": "Feedback is more useful when it is specific and honest.",
      "vietnamese": "Phản hồi hữu ích hơn khi nó cụ thể và chân thành.",
      "audio": "/english/sentences/communication/41.mp3"
    },
    {
      "english": "Feedback is more useful when it is given politely.",
      "vietnamese": "Phản hồi hữu ích hơn khi nó được đưa ra một cách lịch sự.",
      "audio": "/english/sentences/communication/42.mp3"
    },
    {
      "english": "Feedback is more useful when it is focused on improvement.",
      "vietnamese": "Phản hồi hữu ích hơn khi nó tập trung vào việc cải thiện.",
      "audio": "/english/sentences/communication/43.mp3"
    },
    {
      "english": "Feedback is more useful when it is supported by examples.",
      "vietnamese": "Phản hồi hữu ích hơn khi nó được hỗ trợ bằng ví dụ.",
      "audio": "/english/sentences/communication/44.mp3"
    },
    {
      "english": "Feedback is more useful when it is shared at the right time.",
      "vietnamese": "Phản hồi hữu ích hơn khi nó được chia sẻ đúng lúc.",
      "audio": "/english/sentences/communication/45.mp3"
    },
    {
      "english": "Building trust requires honesty and consistency.",
      "vietnamese": "Xây dựng niềm tin đòi hỏi sự trung thực và nhất quán.",
      "audio": "/english/sentences/communication/46.mp3"
    },
    {
      "english": "Building trust requires keeping promises.",
      "vietnamese": "Xây dựng niềm tin đòi hỏi giữ lời hứa.",
      "audio": "/english/sentences/communication/47.mp3"
    },
    {
      "english": "Building trust requires listening without judging.",
      "vietnamese": "Xây dựng niềm tin đòi hỏi lắng nghe mà không phán xét.",
      "audio": "/english/sentences/communication/48.mp3"
    },
    {
      "english": "Building trust requires respecting boundaries.",
      "vietnamese": "Xây dựng niềm tin đòi hỏi tôn trọng giới hạn.",
      "audio": "/english/sentences/communication/49.mp3"
    },
    {
      "english": "Building trust requires admitting mistakes.",
      "vietnamese": "Xây dựng niềm tin đòi hỏi thừa nhận sai lầm.",
      "audio": "/english/sentences/communication/50.mp3"
    }
  ]
};
