# CQMS — Feature list, mức ưu tiên và thứ tự triển khai

> Phân tích từ `Madison_Client_QA.pdf` — 3 trang, và `05-tech-stack 5.md`.
> Ngày lập: 08/12/2026. Đây là backlog đề xuất để chốt phạm vi, không thay thế xác nhận nghiệm thu của khách hàng.

## 1. Kết luận cần nắm

- **Làm luồng nghiệp vụ thủ công trước, bổ sung AI sau; không để AI chặn luồng ghi nhận và xử lý NCR.**
- **Must have không đồng nghĩa làm trước tất cả:** AI và Generative UI vẫn là Must have nhưng phụ thuộc dữ liệu, API và luồng nghiệp vụ đã ổn định.
- Khách hàng yêu cầu **đủ chức năng ban đầu**, không chỉ một bản CRUD quản lý lỗi; nghiệm thu **cả chất lượng lẫn an toàn**. Không tự hạ AI/PPE/GenUI xuống Nice to have để giảm phạm vi.
- **Offline là Must have:** ảnh và mô tả không được mất khi mất mạng; có mạng lại phải gửi được.
- **Quyền theo công trường là nền tảng:** áp dụng cho API, ảnh, dashboard, xuất báo cáo và dữ liệu đưa sang AI; không chỉ ẩn nút trên giao diện.
- **Cán bộ an toàn và yêu cầu hai ngôn ngữ cần chốt sớm:** PDF có đề cập nhưng tech stack chưa mô tả đủ.

### Cách đọc ưu tiên và phụ thuộc

| Ký hiệu | Ý nghĩa |
|---|---|
| **Must have — M** | Cần có cho bản nghiệm thu theo tài liệu hiện có; phần chưa rõ phải chốt, không tự bỏ. |
| **Should have — S** | Nên có để vận hành tốt hơn; phạm vi tối thiểu vẫn chạy nếu chưa làm. Không dùng nhóm này để hạ yêu cầu đã được khách hàng chấp nhận. |
| **Nice to have — N** | Mở rộng sau bản đầu hoặc chưa có yêu cầu chắc chắn. |
| **Block trực tiếp** | Phụ thuộc để tích hợp và kiểm thử thật. Có thể dựng UI bằng mock trước, nhưng chưa coi chức năng hoàn tất. |
| **Điểm cần chốt — Q** | Quyết định nghiệp vụ/phạm vi còn thiếu. Chỉ chặn phần liên quan, không buộc toàn bộ dự án dừng. |

## 2. Căn cứ và giới hạn phân tích

| Nguồn | Điều dùng để lập backlog |
|---|---|
| PDF §1.1–1.2 | Quản lý chất lượng có chỉ số; ghi nhận có ảnh, vị trí, người xử lý, hạn; mục tiêu dưới 5 phút; nhắc quá hạn; AI đủ chính xác để sử dụng. |
| PDF §2.1–2.4, §4.1–4.5 | Khoảng 6–8 công trường; nhân sự có thể phụ trách nhiều nơi; dữ liệu nền bằng Excel; vị trí khu vực/tầng/hạng mục; phân quyền; dùng điện thoại và máy tính. |
| PDF §5.1–5.9 | Ghi nhận, QA/QC phát hành NCR, chỉ huy trưởng giao, cán bộ kỹ thuật cập nhật khắc phục, QA/QC kiểm tra và đóng/trả lại. |
| PDF §7.1–7.6 | PPE từ ảnh tĩnh; mũ và áo phản quang; có cán bộ an toàn; con người xác nhận; không nhận diện danh tính; dùng chung luồng xử lý. |
| PDF §8.1–8.5 | AI điền nháp, mô tả bằng giọng nói là hướng đề xuất; vị trí bắt buộc; giữ ảnh/mô tả khi mất mạng; màn hình đối chiếu tập trung. |
| PDF §9.1–9.6, §10.1–10.4 | Dashboard theo vai trò; GenUI dạng bảng/biểu đồ/thẻ; lọc, ghim, tải về; Excel/PDF; nhắc việc; không cần chuyển NCR cũ hoặc tích hợp phần mềm khác. |
| PDF §11.1–11.2 | Giữ đủ chức năng ban đầu; có thể giới hạn tình huống GenUI cho buổi review; nghiệm thu cả chất lượng lẫn an toàn. |
| Tech stack §2–3 | React responsive; FastAPI Core và AI tách biệt; JWT/RBAC; PostgreSQL; storage private; AI stateless; DigitalOcean; local PostgreSQL/MinIO. |

**Lưu ý đọc nguồn:** PDF là bảng hỏi đáp có cột phản hồi, ghi chú và trạng thái. Nhiều dòng còn ghi `Open`; phản hồi đã có không có nghĩa toàn bộ chi tiết đã được chốt. Ghi chú “Có 2 ngôn ngữ” và các đề xuất mở rộng phải xác nhận lại.

`CQMS.md`, sơ đồ gốc và file Excel mẫu được nhắc đến nhưng **không nằm trong hai file đã cung cấp**. Vì vậy chưa thể cam kết backlog bao phủ mọi chi tiết của “yêu cầu ban đầu”.

## 3. Must have — bắt buộc trong bản nghiệm thu

### 3.1. Nền tảng, tài khoản và dữ liệu

| ID | Feature | Phạm vi tối thiểu / điều kiện hoàn tất | Block trực tiếp | Căn cứ |
|---|---|---|---|---|
| M01 | Chốt quy tắc nghiệp vụ và hợp đồng API | Chốt trường dữ liệu, quyền thao tác, trạng thái, dữ liệu AI trả về và tiêu chí kiểm thử; có OpenAPI/schema dùng chung FE–BE. Chốt từng phần, không đợi mọi câu hỏi đóng mới bắt đầu. | Không; xử lý Q song song | PDF §4–5, §11; tech §3 |
| M02 | Database và migration Core | Schema người dùng, công trường, phân công, vị trí, tổ đội, danh mục, ghi nhận, NCR, ảnh, lần khắc phục, lần kiểm tra, lịch sử và thông báo; migration chạy được trên DB mới. | M01 | Tech §3 |
| M03 | Đăng nhập và phân quyền theo công trường | JWT; 4 vai trò được tech stack nêu: cán bộ kỹ thuật, QA/QC, chỉ huy trưởng, ban quản lý. Một người có thể thuộc nhiều công trường. Kiểm tra quyền tại backend; xử lý token hết hạn. Quyền cán bộ an toàn chốt ở Q01. | M02 | PDF §2.1, §4.4, §10.1; tech §3 |
| M04 | Công trường và cây vị trí | Quản lý/chọn công trường; vị trí theo khu vực, tầng, hạng mục; kiểm tra vị trí thực sự thuộc công trường đang thao tác. Có dữ liệu ban đầu để dùng. | M03 | PDF §4.1–4.2 |
| M05 | Người dùng, tổ đội/nhà thầu phụ và phân công | Quản lý dữ liệu nền; phân công nhân sự vào công trường; chỉ chọn người xử lý thuộc phạm vi hợp lệ. Quyền ai được phân công cần Q02. Có thể nhập dữ liệu nền bằng seed/script đã kiểm tra trước khi có import UI. | M03, M04 | PDF §2.1, §4.1, §4.5 |
| M06 | Danh mục lỗi, mức độ và tham chiếu kỹ thuật | Phân biệt chất lượng/an toàn; mức Nhẹ/Trung bình/Nghiêm trọng; danh mục lỗi dùng thống nhất. Có trường yêu cầu kỹ thuật tham chiếu và nguyên nhân gốc trong hồ sơ. Không mặc định phải xây thư viện tiêu chuẩn riêng. | M03 | PDF §4.1, §4.3, §5.9 |
| M07 | Chụp/tải ảnh và xem ảnh an toàn | Nhận ảnh từ điện thoại hoặc file; kiểm tra loại/kích thước; lưu qua Core vào bucket private; gắn ảnh với hồ sơ/lần khắc phục. Core kiểm tra quyền trước khi cấp quyền xem; không lộ credential storage. | M03, M04, M02 | PDF §1.2, §2.4; tech §2 |
| M08 | Web responsive và điều hướng theo vai trò | Đăng nhập, chọn công trường, danh sách việc, form và màn hình hồ sơ dùng được trên điện thoại/PC. Có loading, lỗi, trạng thái gửi; không phụ thuộc AI mới mở được form. | M03 | PDF §2.4; tech §3 |

### 3.2. Luồng ghi nhận và xử lý NCR

| ID | Feature | Phạm vi tối thiểu / điều kiện hoàn tất | Block trực tiếp | Căn cứ |
|---|---|---|---|---|
| M09 | Ghi nhận lỗi thủ công | Cán bộ kỹ thuật/QA/QC tạo ghi nhận có ảnh, mô tả, công trường, vị trí, loại lỗi và mức độ. Lỗi xử lý tại chỗ vẫn được lưu để thống kê; không ép mọi ghi nhận thành NCR. Chặn chuyển xử lý nếu thiếu trường bắt buộc. | M04, M05, M06, M07, M08 | PDF §4.3, §5.1–5.2, §8.2 |
| M10 | Nháp offline và gửi lại không mất dữ liệu | Lưu ảnh + mô tả + dữ liệu form trên thiết bị, tồn tại sau tải lại trang. Cache màn hình/danh mục cần dùng sau lần truy cập online; có hàng đợi và retry khi kết nối lại trong ứng dụng. Core dùng khóa chống gửi trùng; giữ nháp đến khi xác nhận đã lưu đủ hồ sơ và ảnh. Không yêu cầu AI hoạt động offline hoặc đồng bộ nền khi đóng trình duyệt. | M09; cơ chế chống trùng chốt từ M01–M02 | PDF §2.4, §8.4 |
| M11 | QA/QC đánh giá và phát hành NCR | QA/QC xem ghi nhận và lập NCR khi cần; đưa yêu cầu kỹ thuật và hạn đề xuất vào hồ sơ; phát hành trực tiếp, không thêm cấp duyệt trung gian. Lỗi không lập NCR vẫn có kết quả xử lý và được thống kê; quy tắc hoàn tất nhánh này cần Q04. | M09 | PDF §5.2–5.3 |
| M12 | Giao khắc phục và chốt hạn | Chỉ huy trưởng giao cán bộ kỹ thuật chịu trách nhiệm, gắn tổ đội nếu cần; xem hạn QA/QC đề xuất và được điều chỉnh khi giao; lưu người giao và thời điểm/hạn. Không tự đặt SLA theo số giờ chưa được duyệt. | M11, M05 | PDF §5.4–5.5 |
| M13 | Báo kết quả khắc phục | Cán bộ kỹ thuật được giao cập nhật nội dung và ảnh sau sửa; chỉ huy trưởng được báo thay khi cần. Giữ từng lần nộp kết quả, không ghi đè làm mất bằng chứng cũ. Có nguyên nhân gốc trước khi đóng NCR. | M12, M07 | PDF §5.6–5.7, §5.9 |
| M14 | Kiểm tra lại, trả về và đóng NCR | QA/QC đối chiếu yêu cầu kỹ thuật; chưa đạt phải ghi lý do và trả về xử lý trên **cùng NCR**. Đạt mới được đóng NCR nội bộ; chặn đóng khi thiếu ảnh sau khắc phục/nguyên nhân gốc. Backend chặn sai quyền và sai bước; xử lý cập nhật đồng thời để tránh đóng/ghi đè nhầm. | M13 | PDF §5.8–5.9 |
| M15 | Hồ sơ tập trung và lịch sử xử lý | Một màn hình có ghi nhận gốc, ảnh trước/sau, người phụ trách, hạn, tham chiếu kỹ thuật, nguyên nhân gốc, các lần khắc phục, kết quả kiểm tra và lý do trả lại. Lịch sử ghi cùng giao dịch với thay đổi nghiệp vụ từ các bước trước, không đợi cuối dự án mới bổ sung. | M11, M12, M13, M14 | PDF §4.1, §8.5 |
| M16 | Thông báo nghiệp vụ và nhắc NCR quá hạn | Có hộp thông báo trong ứng dụng; báo giao việc, nộp kiểm tra và trả lại. Tự phát hiện quá hạn, nhắc cả chỉ huy trưởng và người được giao; tránh tạo trùng vô hạn, ngừng nhắc khi đóng. Ban quản lý thấy mức độ và số ngày quá hạn. Biên bản PPE gửi thêm cán bộ an toàn sau khi chốt Q01. | M12, M13, M14, M03 | PDF §1.2, §7.4, §10.2; tech §3 |

### 3.3. Dashboard, AI và báo cáo

| ID | Feature | Phạm vi tối thiểu / điều kiện hoàn tất | Block trực tiếp | Căn cứ |
|---|---|---|---|---|
| M17 | Dashboard cố định theo vai trò | QA/QC: NCR mở/chờ kiểm tra; cán bộ kỹ thuật: việc được giao; chỉ huy trưởng: NCR và quá hạn tại công trường phụ trách; ban quản lý: tổng hợp nhiều công trường, chất lượng/an toàn, xu hướng. Lọc công trường, khoảng ngày, loại lỗi, mức độ, trạng thái; xem số ngày quá hạn. Chốt công thức và mẫu số trước khi hiển thị “tỷ lệ lỗi”. | M11, M12, M14, M03 | PDF §1.2, §9.4, §10.1–10.2 |
| M18 | AI Service độc lập và hợp đồng JSON | FastAPI riêng; tự xác minh JWT; không truy cập DB/Spaces, không gọi Core. Web gọi hai service riêng. AI nhận dữ liệu/ảnh do Web cung cấp và trả JSON đúng schema; kiểm tra đầu vào, giới hạn tải, timeout và lỗi. Lỗi AI không chặn Core hay form thủ công. | M01, M03 | Tech §2–3 |
| M19 | AI hỗ trợ điền form, người dùng xác nhận | Nhận mô tả văn bản và ảnh để tạo bản nháp; tích hợp đầu vào giọng nói theo Q07. Gợi ý loại lỗi/mức độ/mô tả từ danh mục hợp lệ. Không đoán vị trí thiếu; đánh dấu yêu cầu bổ sung. Người dùng sửa và xác nhận rồi Web mới gửi Core; luôn có cách nhập tay khi AI lỗi. | M18, M09 | PDF §1.2, §8.1–8.3; tech §3 |
| M20 | Nhận diện PPE từ ảnh tĩnh | YOLO/ppe-guard nhận diện thiếu mũ/áo phản quang; trả danh sách lỗi và bbox theo schema. Có trạng thái không chắc chắn/không phát hiện; không nhận diện danh tính. Kiểm thử bằng ảnh công trường đại diện; ngưỡng đạt cần Q08. | M18, M06 | PDF §7.1–7.3, §7.6; tech §3 |
| M21 | Rà soát PPE và tạo hồ sơ được xác nhận | Web hiển thị ảnh/bbox và từng vi phạm để giữ, sửa hoặc bỏ; hỗ trợ nhiều lỗi từ một ảnh theo tech stack. Chỉ sau xác nhận mới tạo hồ sơ qua Core; mỗi lỗi độc lập một hồ sơ theo quy tắc Q04. Dùng chung luồng giao, khắc phục, kiểm tra và đóng; thông báo chỉ huy trưởng và cán bộ an toàn. Gửi lại không tạo trùng; lỗi từng mục được hiển thị để retry đúng mục. | M20, M11, M12, M14, M16, M07; cần Q01, Q04 | PDF §7.4–7.6; tech §3 |
| M22 | Hỏi dữ liệu bằng ngôn ngữ tự nhiên / Generative UI | Dùng cho chỉ huy trưởng, ban quản lý và QA/QC. AI trả cấu hình JSON cho bảng, biểu đồ hoặc thẻ chỉ số; Web chỉ render component cho phép, không chạy code/SQL AI sinh. Có lọc, ghim kết quả/cấu hình và tải về qua M23. Phạm vi câu hỏi có thể giới hạn theo kịch bản review đã chốt ở Q09; dashboard cố định vẫn hoạt động khi AI lỗi. | M17, M18, M08; cần Q09 | PDF §9.1–9.6, §11.1; tech §3 |
| M23 | Xuất Excel và PDF | Xuất danh sách/báo cáo theo quyền và bộ lọc hiện tại; số liệu khớp dashboard. Excel qua Core; PDF có thể bắt đầu bằng trang in tối ưu + lưu PDF trên trình duyệt nếu khách hàng chấp nhận. Tránh công thức nguy hiểm khi xuất ô từ nội dung người dùng. Mẫu cần Q09, không mặc định có chữ ký số. | M17, M15 | PDF §9.5; tech §3 |

### 3.4. Triển khai và nghiệm thu

| ID | Feature | Phạm vi tối thiểu / điều kiện hoàn tất | Block trực tiếp | Căn cứ |
|---|---|---|---|---|
| M24 | Môi trường local và cloud chạy được | Local: PostgreSQL + MinIO; cloud: nginx phục vụ Web và proxy `/api`, `/ai`, Core và AI trong 3 container ứng dụng. DB managed và Spaces ở ngoài Compose. Có HTTPS, cấu hình secret ngoài mã nguồn, TLS tới DB, bucket private, migration, health check và cấu hình backup/khôi phục dữ liệu cần thiết. Dựng khung từ đầu; tích hợp dần, không đợi đủ feature mới deploy. | M02, M03, M07, M18 để xác nhận tích hợp đầy đủ | Tech §2–3 |
| M25 | Kiểm thử và nghiệm thu end-to-end | Chạy cả chất lượng và an toàn: tạo lỗi, phát hành, giao, sửa, trả lại một lần, sửa lại, đóng. Kiểm thử quyền chéo công trường, dữ liệu offline, chống trùng, AI lỗi, báo cáo và quá hạn. Đo thời gian ghi nhận và chất lượng AI bằng bộ tiêu chí đã chốt; chuẩn bị dữ liệu demo và hướng dẫn thao tác ngắn. | M10, M15, M16, M19, M21, M22, M23, M24 | PDF §1.2, §11.1–11.2 |

**Quy tắc GenUI bắt buộc:** Core chỉ trả dữ liệu được phép xem. Web chỉ gửi sang AI tập dữ liệu tối thiểu, không gửi JWT/credential của dịch vụ khác. Dữ liệu trình duyệt hoặc JSON AI trả về không phải căn cứ phân quyền; Core kiểm tra lại quyền và bộ lọc cho mọi truy vấn, export, cấu hình ghim và drill-down. AI không được tự thêm, sửa, xóa hồ sơ.

## 4. Should have — nên làm sau khi luồng bắt buộc ổn định

| ID | Feature | Vì sao chưa bắt buộc ở mức tối thiểu | Phụ thuộc |
|---|---|---|---|
| S01 | Import Excel dữ liệu nền có UI, preview và báo lỗi từng dòng | Khách hàng có Excel, nhưng chưa yêu cầu công cụ import tự phục vụ. Bản đầu có thể nạp dữ liệu nền bằng script/seed có kiểm tra. Nếu khách hàng phải tự nhập thường xuyên, nâng thành Must have. | M04, M05, M06; cần file mẫu Q06 |
| S02 | Hạn đề xuất tự động theo mức độ | Bắt buộc có hạn QA/QC đề xuất và chỉ huy trưởng điều chỉnh; chưa có quy định số giờ/ngày để tự tính. Dùng nhập tay trước. | M11, M12; cần Q05 |
| S03 | Email/push ngoài ứng dụng | Nhắc tự động vẫn bắt buộc ở M16; kênh nhận bên ngoài chưa chốt. Nâng thành Must have nếu khách hàng yêu cầu nhận nhắc khi không mở Web. | M16; cần Q05 |
| S04 | Tối ưu tải ảnh và chất lượng dùng trên 4G | M07/M10 đã phải xử lý lỗi tải và không mất ảnh; resize có kiểm soát, ảnh thu nhỏ và tiến trình chi tiết là bước tối ưu tiếp theo. Không nén tới mức mất bằng chứng. | M07, M10 |
| S05 | Bộ lọc cá nhân, thao tác nhanh và dashboard tùy biến thêm | Bộ lọc cần cho nghiệp vụ và ghim GenUI cơ bản đã nằm trong Must have; lưu nhiều bộ lọc, kéo thả bố cục và phím tắt có thể làm sau. | M17, M22 |
| S06 | Theo dõi vận hành AI chi tiết | Có log lỗi tối thiểu ngay từ đầu; màn hình đo độ trễ, số lần người dùng sửa gợi ý và chi phí theo tác vụ có thể bổ sung sau. Không log ảnh/nội dung nhạy cảm mặc định. | M18, M19, M20, M22 |

## 5. Nice to have — mở rộng sau bản đầu

| ID | Feature | Lý do / điều kiện triển khai | Phụ thuộc |
|---|---|---|---|
| N01 | Nhận diện dây an toàn khi làm việc trên cao | PDF đồng ý ưu tiên mũ/áo trước; cần dữ liệu, khả năng xác định bối cảnh làm việc trên cao và kiểm chứng riêng. | M20, M21; có dữ liệu kiểm thử phù hợp |
| N02 | Camera/video PPE liên tục | Khách hàng chọn ảnh chụp cho bản đầu; camera/Wi-Fi chưa đủ. Chỉ mở khi có hạ tầng và phạm vi vận hành được duyệt. | Luồng PPE hoàn chỉnh; thiết kế xử lý video riêng |
| N03 | Đồng bộ offline nền nâng cao | M10 chỉ bảo đảm nháp và gửi lại trong ứng dụng. Đồng bộ khi đóng trình duyệt, sửa hồ sơ nhiều thiết bị và xử lý xung đột phức tạp là phạm vi khác. | M10; kiểm chứng hỗ trợ trình duyệt |
| N04 | GenUI thêm dạng giao diện | Timeline, thư viện ảnh và dạng tương tác khác ngoài bảng/biểu đồ/thẻ chưa cần cho bản đầu. | M22; nhu cầu cụ thể được duyệt |
| N05 | Chữ ký số, quy trình phê duyệt nhiều cấp, mẫu biểu chuyên sâu | Không được yêu cầu rõ; QA/QC hiện được phát hành trực tiếp. Không dựng thêm approval engine trước. | M11, M14, M23; quy trình pháp lý/nghiệp vụ mới |

### Không tự đưa vào backlog hiện tại

- **Chuyển NCR đang mở từ hệ thống cũ:** khách hàng nói hiện không cần, PDF §10.3. Khác với nạp dữ liệu nền công trường/người dùng/danh mục.
- **Kết nối Zalo hoặc phần mềm khác:** hiện không cần tích hợp, PDF §10.4. Zalo trong mô tả hiện trạng không phải yêu cầu phải tích hợp Zalo.
- **Nhận diện danh tính người vi phạm:** trái nguyên tắc đã được chấp nhận ở PDF §7.6.
- **AI tự sửa/xóa dữ liệu, hỏi dashboard bằng giọng nói, dùng dữ liệu ngoài hệ thống:** ngoài phạm vi PDF §9.6. Không nhầm với giọng nói để ghi nhận lỗi ở §8.1.
- **App native riêng, tự train model từ đầu, Kubernetes, self-host LLM:** không phải phương án tech stack hiện tại.

## 6. Trình tự chức năng nên làm

> Thứ tự dưới đây là thứ tự tích hợp. Frontend có thể dựng giao diện bằng mock, AI có thể kiểm thử model và JSON độc lập trước khi các dependency hoàn tất.

| Đợt | Làm trước / sau | Kết quả cần đạt trước khi đi tiếp | Có thể làm song song |
|---|---|---|---|
| **0 — Chốt phần dễ gây làm lại** | M01; ưu tiên Q01–Q05, Q07–Q10 | Có mô hình quyền, trường dữ liệu, trạng thái, quy tắc đóng, hợp đồng AI và phạm vi review tối thiểu. Phần chưa chốt được đánh dấu, không tự suy diễn thành yêu cầu. | Lấy Excel mẫu; đánh giá ppe-guard bằng ảnh mẫu; dựng khung M24. |
| **1 — Nền tảng** | M02, M03; sau đó M04, M05, M06, M07, M08 | Đăng nhập được; dữ liệu phân tách đúng công trường; chọn vị trí/người xử lý; chụp/tải/xem ảnh được. | M18 theo hợp đồng JWT; dựng màn hình mobile và khung offline; deploy local/staging sớm. |
| **2 — Ghi nhận bền vững** | M09, M10 | Nhập tay được cả lỗi chất lượng/an toàn; mất mạng không mất ảnh/mô tả; gửi lại không trùng. | Làm M11 bằng dữ liệu ghi nhận thử; AI form/PPE trả JSON trên dữ liệu mẫu. |
| **3 — Khép kín vòng NCR** | M11, M12, M13, M14; tích hợp M15, M16 | Một lỗi chạy hết từ phát hiện đến đóng; có một lần trả lại trên cùng NCR. Vai trò và lịch sử chính xác. | Hoàn thiện M19, M20; bắt đầu truy vấn tổng hợp M17. |
| **4 — Báo cáo và AI hỗ trợ** | M17, M23; tích hợp M19, M20, M21 | Dashboard/export khớp dữ liệu; form AI sửa được; PPE chỉ tạo hồ sơ sau xác nhận; lỗi AI không chặn nghiệp vụ. | Chuẩn bị dataset/kịch bản M22; kiểm thử bảo mật và offline xuyên suốt. |
| **5 — GenUI và hoàn thiện nghiệm thu** | M22; hoàn tất M24, M25 | Kịch bản GenUI được duyệt chạy được trên dữ liệu đúng quyền; UAT cả chất lượng/an toàn; có số đo và checklist kết quả. | Chỉ lấy S01–S06 nếu Must have đã đạt và còn thời gian. |

### Nếu dùng khung 6 tuần trong tech stack

Đây là **gợi ý mốc**, không phải ước lượng đã cam kết; chưa có số người và mức kinh nghiệm của đội.

| Tuần | Trọng tâm | Mốc kiểm tra |
|---|---|---|
| 1 | Đợt 0–1; khung deploy và AI; thử model PPE từ sớm | Đăng nhập, phân quyền, dữ liệu nền, ảnh; biết sớm model có phù hợp hay không. |
| 2 | Đợt 2; bắt đầu phát hành/giao NCR | Tạo lỗi thủ công và nháp offline chạy thật. |
| 3 | Đợt 3 | NCR có vòng trả lại/đóng; thông báo và lịch sử dùng được. |
| 4 | Dashboard, Excel/PDF; tích hợp AI form và PPE | Core vẫn chạy nếu AI tắt; ảnh PPE tạo được hồ sơ sau xác nhận. |
| 5 | GenUI giới hạn theo kịch bản, ghim/lọc/tải; kiểm thử liên dịch vụ | Dữ liệu đúng quyền, số liệu nhất quán, đầy đủ luồng chất lượng/an toàn. |
| 6 | UAT, sửa lỗi, đo chất lượng AI và thời gian ghi nhận | Nghiệm thu trên môi trường deploy; không dùng tuần cuối để bắt đầu chức năng Must have mới. |

**Nếu không đủ sức chứa:** cắt tính năng S/N trước; giới hạn tình huống GenUI theo §11.1; dùng seed dữ liệu nền và PDF qua trang in nếu được duyệt. Không âm thầm bỏ offline, AI, PPE, phân quyền hoặc luồng trả lại.

## 7. Cái nào block cái nào?

### 7.1. Các nút chặn quan trọng

| Nút chưa xong | Block trực tiếp | Vì sao |
|---|---|---|
| Quy tắc và schema M01 | M02, M18 | Chưa có nền để lưu dữ liệu và thống nhất JSON/HTTP. Có thể chốt theo từng luồng. |
| JWT và quyền công trường M03 | Dữ liệu nền, ảnh, Web có dữ liệu thật, AI có xác thực, truy vấn thật | Không xác định được ai được xem/thao tác gì; test bằng mock không thay thế test quyền. |
| Công trường/vị trí M04; nhân sự M05; danh mục M06 | Ghi nhận M09 và giao việc M12 theo dependency tương ứng | Phiếu không có vị trí hợp lệ hoặc giao sai người thì luồng không nghiệm thu được. |
| Storage ảnh M07 | Ghi nhận M09, khắc phục M13, tích hợp hồ sơ PPE M21 | Ảnh là bằng chứng bắt buộc. Không block việc thử model PPE trực tiếp bằng file. |
| Ghi nhận M09 | Phát hành NCR M11; tích hợp AI form M19; offline M10 | Chưa có luồng lưu chuẩn để AI/offline cùng sử dụng. |
| Phát hành M11 | Giao việc M12 | Chưa có NCR hợp lệ để phân công. |
| Giao việc M12 | Báo khắc phục M13; nhắc việc có người nhận | Chưa có người chịu trách nhiệm và hạn xử lý. |
| Khắc phục M13 | Kiểm tra/đóng M14 | Chưa có kết quả và bằng chứng để QA/QC đối chiếu. |
| Kiểm tra/đóng M14 | Nghiệm thu vòng NCR; hoàn tất hồ sơ M15; dashboard trạng thái M17 | Chưa kiểm chứng được vòng trả lại và số liệu đóng/mở thật. Truy vấn/dashboard vẫn có thể phát triển trước bằng dữ liệu seed. |
| AI Service M18 | AI form M19, PPE M20, GenUI M22 | Chưa có API AI được xác thực và JSON được kiểm tra. **Không block Core.** |
| PPE M20 và quyền/nghiệp vụ an toàn Q01/Q04 | Tạo hồ sơ PPE M21 | Có bbox chưa đủ; còn cần người xác nhận hợp lệ và loại hồ sơ đúng. |
| Dashboard/truy vấn đúng quyền M17 và AI M18 | GenUI M22 | AI chưa có tập dữ liệu hợp lệ hoặc schema hiển thị đáng tin cậy. |
| Nháp offline M10 | Nghiệm thu hiện trường M25 | Luồng online chạy được nhưng chưa đạt yêu cầu giữ ảnh/mô tả khi mất mạng. |
| Cloud tích hợp M24 | UAT môi trường thật M25 | Local chạy được chưa chứng minh HTTPS, proxy, storage, DB và JWT hoạt động khi deploy. |

### 7.2. Chuỗi ưu tiên để gỡ block

1. **Core:** M01 → M02 → M03 → dữ liệu nền/ảnh → M09 → M11 → M12 → M13 → M14 → M15.
2. **Bền vững hiện trường:** M09 → M10 → kiểm thử mất mạng/gửi lại → M25.
3. **AI form:** M01 + M03 → M18; M18 + M09 → M19 → M25.
4. **PPE:** M18 + M06 → M20; M20 + vòng NCR + ảnh + thông báo + Q01/Q04 → M21 → M25.
5. **GenUI:** vòng NCR + quyền → M17; M17 + M18 + Q09 → M22 → M25.
6. **Hạ tầng:** dựng M24 từ đầu; tích hợp Core/ảnh/AI dần; hoàn tất trước M25.

Các chuỗi là quan hệ chức năng, **không phải lịch một người làm tuần tự**. Không có ước lượng công sức nên chưa thể khẳng định đường găng theo thời gian.

### 7.3. Những thứ không nên chặn nhau

- **AI lỗi/chậm không chặn** đăng nhập, ghi nhận thủ công, giao việc, khắc phục, kiểm tra/đóng, dashboard cố định hoặc export từ dữ liệu đã lưu.
- **Chưa có import Excel UI không chặn** làm nghiệp vụ nếu đã nạp bộ dữ liệu nền hợp lệ bằng seed/script.
- **Chưa có cloud không chặn** phát triển local; nhưng cloud phải kiểm chứng trước nghiệm thu môi trường thật.
- **Chưa có model PPE tốt không chặn** Core và luồng xử lý an toàn thủ công; vẫn block nghiệm thu tính năng PPE đã cam kết.
- **Chưa có GenUI không chặn** dashboard cố định; vẫn block nghiệm thu đầy đủ phạm vi có GenUI.
- **Mất mạng không chặn lưu nháp**, nhưng chặn gửi server và gọi AI cho đến khi có mạng.

## 8. Điểm phải chốt sớm để tránh làm lại

| ID | Cần chốt | Nhận định từ hai file | Block / thời điểm phải quyết định |
|---|---|---|---|
| Q01 | Cán bộ an toàn có tài khoản/vai trò riêng hay là trách nhiệm gắn vào một vai trò hiện có? Ai xác nhận PPE, ai nhận thông báo, ai đóng biên bản? | PDF nói cán bộ an toàn kiểm tra chính và nhận biên bản; tech stack chỉ có 4 vai trò. Không tự thêm vai trò thứ 5 hoặc cấp quyền QA/QC cho cán bộ an toàn. | Phần quyền an toàn trong M03, M16, M21; chốt trước tích hợp PPE. |
| Q02 | Ai được quản lý người dùng và phân công nhân sự vào công trường? QA/QC công ty có phạm vi xem tất cả không? | Có yêu cầu phân công theo điều phối của chỉ huy trưởng; quyền điều phối của QA/QC và quyền QA/QC công ty chưa rõ. | M03, M05; chốt trước API phân công. |
| Q03 | Ngôn ngữ nào là ngôn ngữ thứ hai? Cần dịch UI, danh mục, báo cáo hay cả AI? | “Có 2 ngôn ngữ” xuất hiện trong ghi chú PDF, chưa có phạm vi hay cặp ngôn ngữ rõ ràng. | Chốt trong tuần đầu. Nếu xác nhận thuộc yêu cầu ban đầu, là **Must have**, không phải tùy chọn để bỏ. |
| Q04 | Phân biệt ghi nhận, NCR và biên bản an toàn thế nào? Lỗi xử lý tại chỗ hoàn tất ra sao? Trạng thái và số hồ sơ quy định thế nào? | QA/QC quyết định lập NCR; PPE đi cùng luồng; tech stack nói mỗi lỗi độc lập một NCR. Chưa rõ PPE có bỏ qua bước QA/QC phát hành không. | M02, M09, M11, M14, M21; chốt trước schema/state transition cuối cùng. |
| Q05 | Công thức hạn/quá hạn, múi giờ, nhịp nhắc và kênh nhận? | Có hạn đề xuất theo mức độ và được điều chỉnh khi giao; chưa có số giờ/ngày hoặc email/push. | M12, M16, S02, S03; chốt trước kiểm thử quá hạn. |
| Q06 | Excel mẫu, danh mục chuẩn và yêu cầu kỹ thuật tham chiếu cần lưu ở mức nào? | Khách hàng sẽ gửi mẫu qua mentor; chưa có mẫu trong thư mục. Chưa rõ chỉ cần tên tiêu chuẩn/điều khoản hay tệp đính kèm. | Dữ liệu thật M04–M06, S01, mẫu M23. Có thể phát triển bằng bộ dữ liệu mẫu đã thống nhất trước. |
| Q07 | Giọng nói để điền form có bắt buộc trong bản đầu? Hỗ trợ trình duyệt/ngôn ngữ nào? | Giọng nói nằm trong hướng đề xuất AI form; tech stack chưa chọn cách chuyển giọng nói thành văn bản. | Chốt trước nghiệm thu M19. Trong lúc chờ, giữ trong phạm vi dự kiến và làm đầu vào văn bản trước; không tự coi nhập văn bản đã thay thế yêu cầu giọng nói. |
| Q08 | Bộ ảnh/mô tả thử nghiệm, cách đo AI, ngưỡng đạt và cách tính dưới 5 phút? | Khách hàng yêu cầu AI dùng được và đề nghị đội đề xuất con số; chưa có ngưỡng. Cách đo thời gian còn câu hỏi mở. | Tiêu chí M19, M20, M25; chốt sớm trước khi tuyên bố AI đạt. |
| Q09 | Những câu hỏi GenUI nào cần review? Ghim lưu cấu hình hay ảnh chụp số liệu? Export cần mẫu nào? | Có thể chọn tình huống GenUI trước review; Excel/PDF và ghim được chấp nhận ở mức đề xuất. | M22, M23; chốt trước khi mở rộng câu hỏi tự do hoặc viết mẫu báo cáo riêng. |
| Q10 | Ai xác nhận UAT và có tài liệu yêu cầu gốc nào còn thiếu? | PDF yêu cầu giữ đủ chức năng ban đầu, nhưng CQMS.md/sơ đồ gốc chưa được cung cấp; người ký xác nhận chưa rõ. | Chốt phạm vi M01 và nghiệm thu M25; lấy tài liệu gốc trước khi đóng backlog. |

## 9. Trạng thái NCR đề xuất để trao đổi, chưa phải quy tắc đã duyệt

Ghi nhận ban đầu là đối tượng riêng, không mặc định đã có số NCR. Khi QA/QC quyết định cần NCR, vòng tối thiểu:

| Bước | Trạng thái đề xuất | Người thao tác | Điều kiện quan trọng |
|---|---|---|---|
| 1 | Chờ giao | QA/QC phát hành | Hồ sơ đủ dữ liệu, yêu cầu kỹ thuật và hạn đề xuất theo quy tắc đã chốt. |
| 2 | Đang khắc phục | Chỉ huy trưởng giao | Có cán bộ kỹ thuật chịu trách nhiệm và hạn được chốt. |
| 3 | Chờ kiểm tra | Cán bộ kỹ thuật nộp; chỉ huy trưởng được nộp thay | Có kết quả và ảnh sau khắc phục. |
| 4a | Trả lại / cần khắc phục tiếp | QA/QC đánh giá chưa đạt | Có lý do; quay lại xử lý cùng NCR, giữ toàn bộ lần trước. |
| 4b | Đã đóng | QA/QC đánh giá đạt | Đã đối chiếu yêu cầu kỹ thuật; có ảnh sau khắc phục và nguyên nhân gốc. |

- **Quá hạn là thuộc tính tính từ hạn và trạng thái**, không nhất thiết là trạng thái thay thế “Đang khắc phục”. Hồ sơ chờ kiểm tra có tính quá hạn hay không cần Q05.
- Không thêm bước chỉ huy trưởng duyệt phát hành: PDF cho QA/QC phát hành trực tiếp.
- Không thêm mở lại sau khi đã đóng nếu chưa được yêu cầu. “Trả lại” trước khi đóng đã là Must have.
- Nhánh lỗi xử lý tại chỗ không lập NCR và cách PPE đi vào vòng này phải chốt ở Q04, tránh giả định mọi trường hợp giống nhau.

## 10. Checklist nghiệm thu tối thiểu

- [ ] Tài khoản thuộc công trường A không đọc/sửa hồ sơ, ảnh, export hoặc lấy dữ liệu AI của công trường B bằng cách sửa ID/request.
- [ ] Nhân sự được phân công nhiều công trường xem đúng các công trường đó; ban quản lý xem đúng phạm vi tổng hợp được cấp.
- [ ] Tạo ghi nhận chất lượng và an toàn có ảnh/vị trí; trường bắt buộc thiếu thì không chuyển xử lý được.
- [ ] Lỗi xử lý tại chỗ vẫn có ghi nhận và được thống kê, không ép tạo NCR sai quy tắc.
- [ ] QA/QC phát hành; chỉ huy trưởng giao và điều chỉnh hạn; cán bộ kỹ thuật báo kết quả; chỉ huy trưởng báo thay được.
- [ ] QA/QC trả lại một lần với lý do; lần sửa tiếp theo giữ cùng NCR và không mất ảnh/lịch sử cũ.
- [ ] Chỉ QA/QC hoặc chủ thể được chốt cho luồng an toàn được đóng; thiếu nguyên nhân gốc/ảnh sau khắc phục thì bị chặn.
- [ ] Mất mạng, nhập mô tả và chụp ảnh, tải lại trang: nháp còn; kết nối lại gửi thành công; gửi lại không tạo bản ghi trùng.
- [ ] NCR quá hạn nhắc đúng chỉ huy trưởng và người được giao; ban quản lý thấy mức độ và số ngày quá hạn.
- [ ] Tắt AI Service: luồng Core thủ công và dashboard cố định vẫn sử dụng được.
- [ ] AI form tạo nháp sửa được; không tự điền vị trí không có căn cứ; nội dung chỉ lưu sau xác nhận; đầu vào giọng nói kiểm thử theo Q07.
- [ ] PPE nhận ảnh tĩnh, hiển thị từng gợi ý/bbox; không tạo hồ sơ trước xác nhận, không nhận diện danh tính; nhiều lỗi gửi lại không tạo trùng.
- [ ] Cán bộ an toàn nhận biên bản đúng cách đã được duyệt.
- [ ] GenUI render đúng loại giao diện cho phép, không thực thi code/SQL tùy ý, không ghi dữ liệu và không vượt phạm vi quyền.
- [ ] Dashboard, bộ lọc, kết quả GenUI và Excel/PDF nhất quán trên cùng tập dữ liệu và khoảng ngày.
- [ ] Ghim và tải kết quả hoạt động đúng phạm vi đã chốt; yêu cầu hai ngôn ngữ kiểm thử theo Q03 nếu được xác nhận.
- [ ] Đo thời gian ghi nhận trên điện thoại và chất lượng AI bằng bộ thử/ngưỡng đã duyệt; không tự tuyên bố đạt mục tiêu khi chưa có số đo.
- [ ] Môi trường cloud chạy qua HTTPS, DB/ảnh đúng cấu hình private; đã kiểm tra backup/khôi phục và luồng xử lý lỗi tải ảnh.

## 11. Việc nên bắt đầu ngay

1. **Chốt quyền, mô hình hồ sơ và tiêu chí review:** Q01–Q05, Q07–Q10; xin CQMS.md, sơ đồ và Excel mẫu còn thiếu.
2. **Xây một lát cắt chạy thật:** đăng nhập → chọn công trường/vị trí → chụp ảnh → lưu ghi nhận thủ công → QA/QC phát hành → giao → sửa → trả lại → đóng. Tích hợp offline và lịch sử ngay trong quá trình làm, không vá vào cuối.
3. **AI chạy song song theo schema:** thử form/PPE sớm để phát hiện giới hạn model; chỉ tích hợp lưu dữ liệu qua Core sau xác nhận. Làm GenUI sau khi truy vấn/dashboard đúng quyền đã ổn định.
