// 8 bộ tranh truyện tương tác (mỗi bộ 4 khung tranh rõ ràng theo trình tự Mở đầu -> Diễn biến -> Cao trào -> Kết thúc)

export const PICTURE_STORIES = [
  {
    id: 'tho-bong-chia-ca-rot',
    title: 'Thỏ Bông Chia Cà Rốt',
    theme: 'friendship',
    themeLabel: 'Tình bạn & Chia sẻ',
    age: '3–6 tuổi',
    emoji: '🐰',
    description: 'Thỏ Bông thu hoạch được ba củ cà rốt giòn ngọt và chia sẻ cùng bạn Sóc Nâu đang đói bụng.',
    frames: [
      {
        caption: 'Sáng sớm đẹp trời, Thỏ Bông ra vườn và thu hoạch được ba củ cà rốt màu cam thật to và giòn ngọt.',
        prompt: 'Con đếm xem bạn Thỏ Bông có mấy củ cà rốt nào?',
        vocab: ['cà rốt', 'thu hoạch', 'sáng sớm'],
      },
      {
        caption: 'Trên đường về nhà, Thỏ Bông gặp bạn Sóc Nâu vừa đi hái hạt dẻ về, trông Sóc hơi mệt và đói bụng.',
        prompt: 'Con thấy bạn Sóc Nâu đang cảm thấy như thế nào?',
        vocab: ['gặp gỡ', 'đói bụng', 'hạt dẻ'],
      },
      {
        caption: 'Thỏ Bông mỉm cười thật tươi, lấy ngay củ cà rốt ngon nhất tặng cho bạn Sóc Nâu.',
        prompt: 'Bạn Thỏ Bông đã làm hành động gì thật tốt bụng nhỉ?',
        vocab: ['chia sẻ', 'tặng bạn', 'tốt bụng'],
      },
      {
        caption: 'Hai bạn cùng ngồi dưới nắng vàng thưởng thức bữa ăn ngon lành. Chia sẻ làm niềm vui nhân lên gấp đôi!',
        prompt: 'Khi con chia sẻ đồ chơi hoặc bánh kẹo với bạn, con thấy trong lòng thế nào?',
        vocab: ['niềm vui', 'tình bạn', 'ấm áp'],
      },
    ],
  },
  {
    id: 'rua-con-len-dinh-doi',
    title: 'Rùa Con Lên Đỉnh Đồi',
    theme: 'habit',
    themeLabel: 'Nề nếp & Kiên trì',
    age: '3–7 tuổi',
    emoji: '🐢',
    description: 'Rùa Con bước chậm rãi nhưng không bỏ cuộc, cuối cùng ngắm được cầu vồng rực rỡ trên đỉnh đồi.',
    frames: [
      {
        caption: 'Dưới chân ngọn đồi xanh mướt, Rùa Con ngước nhìn lên đỉnh cao và quyết tâm tự mình leo lên đó.',
        prompt: 'Ngọn đồi có màu gì và Rùa Con đang chuẩn bị làm gì thế?',
        vocab: ['ngọn đồi', 'quyết tâm', 'bắt đầu'],
      },
      {
        caption: 'Con dốc khá cao làm Rùa Con thấm mệt, mồ hôi lấm tấm, nhưng Rùa tự nhủ: "Cứ bước từng bước nhỏ thôi!"',
        prompt: 'Khi gặp việc hơi khó, Rùa Con có bỏ cuộc không con?',
        vocab: ['kiên trì', 'từng bước', 'cố gắng'],
      },
      {
        caption: 'Bạn Chim Sâu bay ngang qua, hót líu lo cổ vũ: "Cố lên Rùa Con ơi, sắp tới đỉnh đồi rồi!"',
        prompt: 'Ai đã bay đến động viên bạn Rùa Con vậy nhỉ?',
        vocab: ['cổ vũ', 'động viên', 'chim sâu'],
      },
      {
        caption: 'Cuối cùng Rùa Con cũng lên đến đỉnh đồi và ngắm nhìn cầu vồng rực rỡ thật xứng đáng!',
        prompt: 'Trên đỉnh đồi, Rùa Con nhìn thấy điều gì đẹp tuyệt vời?',
        vocab: ['đỉnh đồi', 'cầu vồng', 'thành công'],
      },
    ],
  },
  {
    id: 'giot-nuoc-nho-du-lich',
    title: 'Giọt Nước Nhỏ Đi Du Lịch',
    theme: 'nature',
    themeLabel: 'Thiên nhiên kỳ diệu',
    age: '4–8 tuổi',
    emoji: '💧',
    description: 'Hành trình kỳ diệu của Giọt Nước Nhỏ: từ biển xanh bay lên thành mây, hóa thành mưa tưới mát hoa.',
    frames: [
      {
        caption: 'Giọt Nước Nhỏ sống cùng hàng triệu anh em ngoài đại dương xanh thẳm, ngày ngày nhảy múa theo sóng.',
        prompt: 'Ban đầu, Giọt Nước Nhỏ đang ở đâu vậy con?',
        vocab: ['đại dương', 'sóng biển', 'trong veo'],
      },
      {
        caption: 'Ông Mặt Trời chiếu những tia nắng ấm áp, giúp Giọt Nước Nhỏ hóa thành làn hơi nhẹ tênh bay lên bầu trời.',
        prompt: 'Nhờ có ai mà Giọt Nước Nhỏ có thể bay lên cao thế nhỉ?',
        vocab: ['ánh nắng', 'bốc hơi', 'bay cao'],
      },
      {
        caption: 'Trên cao, Giọt Nước gặp rất nhiều bạn mới, cùng nắm tay nhau kết thành đám mây lớn rồi rơi xuống thành cơn mưa mát.',
        prompt: 'Khi đám mây lớn và nặng, điều gì xảy ra tiếp theo?',
        vocab: ['đám mây', 'cơn mưa', 'nhảy dù'],
      },
      {
        caption: 'Giọt Nước đáp xuống vườn hoa, tưới mát cho bông hoa hồng nở rộ trước khi chảy theo dòng suối trở về biển.',
        prompt: 'Cơn mưa đã giúp ích gì cho bông hoa trong vườn nào?',
        vocab: ['tưới mát', 'nở rộ', 'tuần hoàn'],
      },
    ],
  },
  {
    id: 'meo-mun-tim-mu-do',
    title: 'Chú Mèo Mun Tìm Mũ Đỏ',
    theme: 'habit',
    themeLabel: 'Nề nếp & Kiên trì',
    age: '3–6 tuổi',
    emoji: '🐱',
    description: 'Mèo Mun quên mất để chiếc mũ đỏ yêu thích ở đâu và học được thói quen cất đồ đúng chỗ.',
    frames: [
      {
        caption: 'Sáng nay Mèo Mun chuẩn bị đi chơi công viên nhưng tìm mãi chẳng thấy chiếc mũ đỏ yêu thích đâu cả.',
        prompt: 'Mèo Mun đang tìm món đồ gì để đi chơi công viên?',
        vocab: ['mũ đỏ', 'tìm kiếm', 'băn khoăn'],
      },
      {
        caption: 'Mèo Mun bình tĩnh tìm quanh chiếc ghế sofa màu cam trong phòng khách nhưng vẫn không thấy mũ đâu.',
        prompt: 'Mèo Mun đã tìm ở đâu đầu tiên nhỉ?',
        vocab: ['ghế sofa', 'quan sát', 'bình tĩnh'],
      },
      {
        caption: 'Bỗng Mèo Mun nhớ ra hôm qua mình đã cất đồ chơi vào giỏ xanh. A! Chiếc mũ đỏ nằm ngay trên đó!',
        prompt: 'Con chỉ tay xem chiếc mũ đỏ đang nằm ở chỗ nào trong tranh?',
        vocab: ['giỏ đồ chơi', 'phát hiện', 'ngăn nắp'],
      },
      {
        caption: 'Mèo Mun đội chiếc mũ đỏ thật bảnh bao và tự hứa từ nay sẽ luôn cất đồ đúng chỗ sau khi dùng.',
        prompt: 'Ở nhà con thường cất mũ và đồ chơi của mình ở đâu?',
        vocab: ['gọn gàng', 'đúng chỗ', 'tự giác'],
      },
    ],
  },
  {
    id: 'cay-hat-dau-be-na',
    title: 'Cây Hạt Đậu Của Bé Na',
    theme: 'nature',
    themeLabel: 'Thiên nhiên kỳ diệu',
    age: '3–7 tuổi',
    emoji: '🌱',
    description: 'Bé Na gieo một hạt đậu nhỏ, chăm chỉ tưới nước mỗi ngày và chứng kiến cây lớn lên nở hoa trắng.',
    frames: [
      {
        caption: 'Bé Na nhẹ nhàng đặt một hạt đậu nhỏ xíu vào chiếc chậu đất nâu ấm áp đặt ngoài ban công.',
        prompt: 'Bé Na vừa gieo gì vào trong chậu đất vậy con?',
        vocab: ['hạt đậu', 'chậu đất', 'gieo hạt'],
      },
      {
        caption: 'Mỗi buổi sáng, bé Na đều cầm bình tưới màu xanh tưới nước nhẹ nhàng. Một chồi non xanh biếc nhú lên!',
        prompt: 'Để hạt đậu nảy mầm, bé Na đã chăm sóc nó như thế nào?',
        vocab: ['tưới nước', 'chồi non', 'chăm sóc'],
      },
      {
        caption: 'Nhờ có nắng ấm và nước mát, cây đậu vươn cao thật nhanh với những chiếc lá xanh mướt xòe rộng.',
        prompt: 'Con thấy cây đậu bây giờ khác lúc mới gieo ở điểm nào?',
        vocab: ['vươn cao', 'lá xanh', 'lớn nhanh'],
      },
      {
        caption: 'Một sáng đẹp trời, trên ngọn cây đậu nở ra một bông hoa trắng nhụy vàng thật xinh xắn làm bé Na reo vui!',
        prompt: 'Bông hoa trên cây đậu có màu gì thế con?',
        vocab: ['nở hoa', 'kiên nhẫn', 'kỳ diệu'],
      },
    ],
  },
  {
    id: 'gau-con-chiec-o-cau-vong',
    title: 'Gấu Con Và Chiếc Ô Cầu Vồng',
    theme: 'friendship',
    themeLabel: 'Tình bạn & Chia sẻ',
    age: '3–7 tuổi',
    emoji: '🐻',
    description: 'Trời bất chợt đổ mưa, Gấu Con dùng chiếc ô cầu vồng che chung với bạn Thỏ Bông cùng đi về nhà.',
    frames: [
      {
        caption: 'Buổi chiều trời đổ cơn mưa rào, Gấu Con bung chiếc ô cầu vồng rực rỡ để đi dạo về nhà.',
        prompt: 'Chiếc ô của Gấu Con có những màu sắc nào con kể thử xem?',
        vocab: ['cơn mưa', 'chiếc ô', 'rực rỡ'],
      },
      {
        caption: 'Đi ngang qua bãi cỏ, Gấu Con thấy bạn Thỏ Bông quên mang ô nên đang đứng trú mưa dưới tán cây.',
        prompt: 'Bạn Thỏ Bông đang gặp khó khăn gì giữa trời mưa?',
        vocab: ['trú mưa', 'quên ô', 'lo lắng'],
      },
      {
        caption: 'Gấu Con chạy ngay tới gọi: "Thỏ ơi, vào đi chung ô với mình nhé!" Chiếc ô rộng đủ che cho cả hai bạn.',
        prompt: 'Nếu con là Gấu Con, con sẽ nói gì với bạn Thỏ?',
        vocab: ['giúp đỡ', 'che chung', 'tốt bụng'],
      },
      {
        caption: 'Mưa tạnh, ông Mặt Trời ló dạng và một chiếc cầu vồng khổng lồ hiện lên chúc mừng tình bạn đẹp của hai bạn!',
        prompt: 'Sau cơn mưa, trên bầu trời xuất hiện điều gì thật đẹp?',
        vocab: ['tạnh mưa', 'cầu vồng', 'hạnh phúc'],
      },
    ],
  },
  {
    id: 'chuyen-tau-dem-soc-nau',
    title: 'Chuyến Tàu Đêm Của Sóc Nâu',
    theme: 'adventure',
    themeLabel: 'Phiêu lưu vui nhộn',
    age: '4–8 tuổi',
    emoji: '🚂',
    description: 'Sóc Nâu lần đầu đi chuyến tàu đêm băng qua rừng thông và đàn đom đóm để đến thăm nhà bà ngoại.',
    frames: [
      {
        caption: 'Sóc Nâu cầm chiếc vé nhỏ trên tay, háo hức chuẩn bị bước lên chuyến tàu đêm đi thăm bà ngoại.',
        prompt: 'Sóc Nâu chuẩn bị đi đâu trên chuyến tàu màu đỏ thế con?',
        vocab: ['vé tàu', 'háo hức', 'khởi hành'],
      },
      {
        caption: 'Đoàn tàu lăn bánh êm ru, lướt qua khu rừng thông xanh thẫm dưới ánh trăng tròn sáng tỏ.',
        prompt: 'Nhìn qua ô cửa sổ toa tàu, Sóc Nâu thấy bầu trời ban đêm thế nào?',
        vocab: ['lăn bánh', 'rừng thông', 'ánh trăng'],
      },
      {
        caption: 'Bỗng cả một đàn đom đóm vàng lấp lánh bay lượn quanh cửa sổ như đang vẫy tay chào Sóc Nâu dũng cảm.',
        prompt: 'Những chấm sáng vàng bay quanh tàu là bạn gì nhỉ?',
        vocab: ['đom đóm', 'lấp lánh', 'dũng cảm'],
      },
      {
        caption: 'Tàu dừng ở sân ga nhỏ. Ngôi nhà mái đỏ ấm áp của bà ngoại hiện ra ngay trước mắt chào đón Sóc Nâu!',
        prompt: 'Sóc Nâu đã đến nơi chưa? Con đoán bà ngoại sẽ nói gì với Sóc Nâu?',
        vocab: ['sân ga', 'bà ngoại', 'sum họp'],
      },
    ],
  },
  {
    id: 'bua-tiec-sinh-nhat-trong-rung',
    title: 'Bữa Tiệc Sinh Nhật Trong Rừng',
    theme: 'adventure',
    themeLabel: 'Phiêu lưu vui nhộn',
    age: '3–7 tuổi',
    emoji: '🎂',
    description: 'Các bạn nhỏ trong rừng bí mật chuẩn bị hoa và bánh kem để tổ chức sinh nhật bất ngờ cho Gấu Con.',
    frames: [
      {
        caption: 'Hôm nay là sinh nhật của Gấu Con! Cả khu rừng treo đầy bóng bay rực rỡ chúc mừng bạn nhỏ.',
        prompt: 'Hôm nay là ngày đặc biệt gì của bạn Gấu Con nào?',
        vocab: ['sinh nhật', 'bóng bay', 'hào hứng'],
      },
      {
        caption: 'Thỏ Bông hái hoa tươi trang trí, còn Sóc Nâu khéo léo mang tới chiếc bánh kem dâu tây ngọt ngào.',
        prompt: 'Mỗi bạn đã chuẩn bị món quà gì cho bữa tiệc thế?',
        vocab: ['bánh kem', 'trang trí', 'chung tay'],
      },
      {
        caption: 'Gấu Con nhắm mắt ước một điều ước thật đẹp rồi thổi tắt ngọn nến lung linh trong tiếng vỗ tay rộn ràng.',
        prompt: 'Nếu hôm nay là sinh nhật con, con sẽ ước điều gì nào?',
        vocab: ['thổi nến', 'điều ước', 'rộn ràng'],
      },
      {
        caption: 'Cả nhóm bạn cùng hát vang, chia bánh ngọt và cảm ơn nhau vì đã tạo nên một ngày thật đáng nhớ!',
        prompt: 'Con muốn gửi lời chúc gì đến bạn Gấu Con nhân ngày sinh nhật?',
        vocab: ['biết ơn', 'đoàn kết', 'kỷ niệm'],
      },
    ],
  },
];
