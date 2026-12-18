/* CẤU HÌNH NỘI DUNG: thay null bằng giá VNĐ hoặc URL chính thức. Không đặt thông tin bí mật trong file này. */
window.SITE_CONFIG = {
  // VIDEO DEMO: mỗi tool có URL MP4/WebM và ảnh bìa riêng. null = khung chờ.
  // Ví dụ: src: 'assets/videos/size-master.mp4', poster: 'assets/videos/size-master.webp'.
  // src hỗ trợ file MP4/WebM hoặc YouTube: youtube.com/watch?v=..., youtu.be/..., shorts/..., embed/...
  // Hỗ trợ Google Drive /file/d/ID/view (chia sẻ Người xem qua liên kết). null = khung chờ.
  toolVideos: {
    "SDI": { src: 'https://drive.google.com/file/d/1wYlvQxxW5fzP-QzpjG-vz1MFm_c2XCzM/view', poster: null },
    "Decal Nesting Pro": { src: 'https://drive.google.com/file/d/1Viila-zjqnKpqCSORhFPbkFDvrB7gxC9/view', poster: null },
    "Color Test": { src: 'https://drive.google.com/file/d/1mWtHdiEK8A9I7RX63EgDFdr1tqjO60nB/view', poster: null },
    "Nudge": { src: 'https://drive.google.com/file/d/1JJGx5ZTSUgfZNTScWrX82UCztZdnvtLy/view', poster: null },
    "Resize & Rotate Master": { src: 'https://drive.google.com/file/d/1zD8L12qcissiNTpqoI01hY7YSAgjB3BE/view', poster: null },
    "Scale Calculator": { src: 'https://drive.google.com/file/d/1Kl4pgxXOyvJ8GC9pU0CyWL5xRkdBu-vd/view', poster: null },
    "RealSize": { src: 'https://drive.google.com/file/d/1LydAwhG3LgKTcpXSkET9hsiCwopFCRAT/view', poster: null },
    "TrueSize Classic": { src: 'https://drive.google.com/file/d/1eTH57uLZCsQN_DmDFdsYRbH2Fp1UDqvy/view', poster: null },
    "Quick BG Remover Studio": { src: 'https://drive.google.com/file/d/1zw1LadqfZlD1at3mJuvU_COWXTO6ty7t/view', poster: null },
    "Quick Artboard Export": { src: 'https://drive.google.com/file/d/13Qf7KW2WjybS4ew8UbEKqFfDUjXyIb9L/view', poster: null },
    "Auto Nesting Classic": { src: 'https://drive.google.com/file/d/1fPIN9uVnaWcREUSRXX-gFOzc77-UbtY3/view', poster: null },
    "Vector Assembler": { src: 'https://drive.google.com/file/d/18_wIRzHZrunsbBt18TfVqMPlH9_eVq6p/view', poster: null },
    "Image Replacer": { src: 'https://drive.google.com/file/d/1YD9lkt2p-53iy1vtt0YTfPPtixKcuRSs/view', poster: null },
    "Smart Replace Ultra": { src: 'https://drive.google.com/file/d/1iPHO9HbALepPj7a0LoGoRCbk0iF-T6tU/view', poster: null },
    "Size Master": { src: 'https://youtu.be/lLSDLNYfbaM', poster: null },
    "Pattern Grading": { src: 'https://youtu.be/rWyQvuXBvIc', poster: null },
    "Pattern Picker": { src: 'https://drive.google.com/file/d/1M6zBvg_EjViXUaWXcQi0t3_Wsds7QfPs/view', poster: null },
    "Garment Sew Pro": { src: 'https://www.youtube.com/watch?v=zgr9Z7De0XU', poster: null },
    "AutoMark Pro": { src: 'https://drive.google.com/file/d/1Kc7bLH3nD3PssOQWeIU8FOf3-E34qWIO/view', poster: null },
    "Auto Nesting Ultra": { src: 'https://www.youtube.com/watch?v=kXWcru_Eh6w', poster: null },
    "Decal Nesting": { src: 'https://drive.google.com/file/d/1Viila-zjqnKpqCSORhFPbkFDvrB7gxC9/view', poster: null },
    "AutoKit Pro": { src: 'https://drive.google.com/file/d/1mj90rWOqbOcy1YvePmisOT0rFeXjBHwV/view', poster: null },
    "Smart Fill Ultra": { src: 'https://drive.google.com/file/d/1MblEHTUzM6sbQB6hXPJtvX5iK023X-pu/view', poster: null },
    "Smart Digit Replacer": { src: 'https://drive.google.com/file/d/1VOskY0-8QB9ZXyxdSYlPpIxc2PMrPAF6/view', poster: null },
    "GOS Flow": { src: 'https://www.youtube.com/watch?v=P30Qi3-O0zs', poster: null },
    "CMYK Image Matcher": { src: 'https://drive.google.com/file/d/1NzmmgAjWmtdOKL6nGok38UtHsulwBZfq/view', poster: null },
    "Logo Spec & Position Note": { src: 'https://youtu.be/m-ANwxjv8-E', poster: null },
    "Pre-Print QC": { src: 'https://drive.google.com/file/d/17Y5ncRGFOLq1_aeorrBIlvEevcRHa_0V/view', poster: null },
    "Master Measure": { src: 'https://drive.google.com/file/d/1iVbOaBHXZ0iFKVCAJVQZy_pbJnMt3mye/view', poster: null },
    "Quick Artboard Export V2": { src: 'https://youtu.be/Oz31MIKCxWY', poster: null },
    "Layer Renamer": { src: 'https://drive.google.com/file/d/1joinK1vCBsrFx09P7TSGk4gZSfAe0_We/view', poster: null },
    "Smart True Size": { src: 'https://drive.google.com/file/d/1wxfP6tj_5sYOCMviTjW0b_fKdT2YARXs/view', poster: null },
    "Font Maker": { src: 'https://youtu.be/8bK97UgtXns', poster: null },
    "AI Trace": { src: 'https://youtu.be/5jw6MUmGoAk', poster: null },
    "Measure Tool": { src: 'https://youtu.be/r7oZM2Q41B8', poster: null }
  },
  prices: {
    monthly: { designer: 490000, studio: 690000, enterprise: null },
    yearly: { designer: 2900000, studio: 5900000, enterprise: null },
    lifetime: { designer: 4900000, studio: 7900000, enterprise: null }
  },
  // Giá gốc đề xuất làm mốc niêm yết; cần xác nhận trước khi quảng cáo như giá đã áp dụng.
  listPrices: {
    monthly: { designer: 690000, studio: 990000 },
    yearly: { designer: 4900000, studio: 8900000 },
    lifetime: { designer: 7900000, studio: 11900000 }
  },
  // Ví dụ: 'https://ten-mien-cua-ban.vn/download/garment-os.exe'
  downloads: { garment: null, vectitch: null, pixtitch: null },
  releaseNotes: null,
  docs: null,
  // Điền URL https://zalo.me/... và https://m.me/...; hotline chỉ điền số điện thoại.
  contacts: { zalo: null, messenger: null, hotline: null },
  // Ảnh thật tỷ lệ 16:9, ví dụ 'assets/garment-os.webp'. null sẽ dùng mockup minh họa.
  screenshots: { garment: null, vectitch: null, pixtitch: null },
  // Endpoint POST JSON nhận {name, phone, plan, message, period}. Để null: tải yêu cầu .txt trên máy, KHÔNG báo đã gửi.
  // POST JSON yêu cầu dùng thử. Backend phải kiểm tra 1 máy/SĐT trước khi cấp quyền.
  // Google Apps Script Web App URL ending in /exec. Keep the Sheet private.
  googleSheetsEndpoint: 'https://script.google.com/macros/s/AKfycbw29nh74DWF4fdcUwkQc26tbSzZ0HJphnVVpPRoSnTg5omcIUIgk6UNZspk2OGGYkQyJQ/exec',
  trialEndpoint: null,
  leadEndpoint: null
};

// Bật sau khi cài scripts/verify-supabase.sql. Chỉ dùng sb_publishable_.
window.GOS_VERIFY = {
  url: 'https://wvtopnbxwuwgydiljssu.supabase.co',
  publishableKey: 'sb_publishable_52dbtvoGA92qnJZODF29sg__1pQHU9X'
};
