// Danh sách 8 sản phẩm chính thức của Cat Coffee TP.HCM
// Chia làm 2 nhóm: "ca-phe-hat" (Cà phê hạt) và "choi-voi-meo" (Dịch vụ chơi với mèo)

const PRODUCTS = [
  {
    id: "cf-01",
    name: "Cà phê hạt Arabica Cầu Đất (250g)",
    category: "ca-phe-hat",
    categoryLabel: "Cà phê hạt",
    price: 145000,
    badge: "Bán chạy",
    emoji: "☕🫘",
    bgColor: "linear-gradient(135deg, #f8dcc0 0%, #eab98a 100%)",
    tagColor: "#6f4528",
    description: "Hạt rang mộc vừa từ vùng cao Cầu Đất, hương hoa trái thanh dịu, hậu vị ngọt sâu dễ uống mỗi sáng."
  },
  {
    id: "cf-02",
    name: "Cà phê hạt Robusta Đắk Lắk Honey (500g)",
    category: "ca-phe-hat",
    categoryLabel: "Cà phê hạt",
    price: 165000,
    badge: "Đậm gu Việt",
    emoji: "🫘🔥",
    bgColor: "linear-gradient(135deg, #ead0b3 0%, #cfa072 100%)",
    tagColor: "#54321b",
    description: "Sơ chế mật ong tự nhiên, vị đậm sánh cùng hương sô-cô-la rang, chuẩn vị pha phin sữa đá Sài Gòn."
  },
  {
    id: "cf-03",
    name: "Blend Mèo Lười Sáng Sớm (250g)",
    category: "ca-phe-hat",
    categoryLabel: "Cà phê hạt",
    price: 120000,
    badge: "Đặc trưng quán",
    emoji: "🐱☕",
    bgColor: "linear-gradient(135deg, #fde6cc 0%, #f5c091 100%)",
    tagColor: "#7c4a27",
    description: "Phối trộn 60% Arabica thơm thanh và 40% Robusta đậm đà theo công thức riêng của nhà Cat Coffee."
  },
  {
    id: "cf-04",
    name: "Cà phê hạt Culi Thượng Hạng (500g)",
    category: "ca-phe-hat",
    categoryLabel: "Cà phê hạt",
    price: 190000,
    badge: "Tỉnh táo",
    emoji: "⚡🫘",
    bgColor: "linear-gradient(135deg, #e2c6ad 0%, #bc8e6b 100%)",
    tagColor: "#472814",
    description: "Tuyển chọn những hạt Culi đơn tròn đầy giàu caffeine, thể chất dày dặn và thơm nồng quyến rũ."
  },
  {
    id: "cat-01",
    name: "Vé Phòng Mèo 1 Giờ (Kèm 1 nước tự chọn)",
    category: "choi-voi-meo",
    categoryLabel: "Dịch vụ chơi với mèo",
    price: 85000,
    badge: "Được yêu thích",
    emoji: "🐾🧋",
    bgColor: "linear-gradient(135deg, #ffe4df 0%, #ffc2b8 100%)",
    tagColor: "#8c372e",
    description: "Voucher thẻ cứng giao tận tay: 60 phút vui đùa cùng hơn 25 bé mèo Anh, Munchkin, Ragdoll và 1 đồ uống."
  },
  {
    id: "cat-02",
    name: "Combo Đôi Hẹn Hò Cùng Boss (2 người)",
    category: "choi-voi-meo",
    categoryLabel: "Dịch vụ chơi với mèo",
    price: 175000,
    badge: "Tiết kiệm",
    emoji: "🐈💛",
    bgColor: "linear-gradient(135deg, #fff2cc 0%, #ffda85 100%)",
    tagColor: "#85560d",
    description: "Trọn gói 2 vé không giới hạn thời gian trong ngày, 2 ly cà phê kem muối và 1 phần bánh thưởng cho mèo."
  },
  {
    id: "cat-03",
    name: "Set Súp Thưởng & Cỏ Mèo Làm Quen Boss",
    category: "choi-voi-meo",
    categoryLabel: "Dịch vụ chơi với mèo",
    price: 65000,
    badge: "Boss mê tít",
    emoji: "🐟🧶",
    bgColor: "linear-gradient(135deg, #dff6e8 0%, #b0e5c6 100%)",
    tagColor: "#1d633f",
    description: "Bộ phiếu đổi 5 thanh súp thưởng dinh dưỡng và đồ chơi cần câu tại quán giúp các bé mèo quấn quýt bên bạn."
  },
  {
    id: "cat-04",
    name: "Thẻ Thành Viên Yêu Mèo (5 lần ghé quán)",
    category: "choi-voi-meo",
    categoryLabel: "Dịch vụ chơi với mèo",
    price: 320000,
    badge: "Miễn phí ship",
    emoji: "👑🐱",
    bgColor: "linear-gradient(135deg, #ece0fa 0%, #cfb4f0 100%)",
    tagColor: "#53307a",
    description: "Thẻ cứng in tên riêng giao tận nơi, gồm 5 lượt vào phòng mèo kèm nước miễn phí, hạn dùng linh hoạt 90 ngày."
  }
];
