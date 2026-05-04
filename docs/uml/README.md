# Bộ sơ đồ UML PlantUML cho DentaCare

Thư mục này chứa các sơ đồ UML tĩnh phục vụ báo cáo phân tích và thiết kế hệ thống DentaCare. Nội dung được dựng theo code hiện tại của project MERN/MongoDB và có tham khảo cách tổ chức sơ đồ trong các tài liệu đồ án mẫu.

## Danh sách sơ đồ

| File | Nội dung |
| --- | --- |
| `usecase-overview.puml` | Use case tổng quan theo actor: khách vãng lai, bệnh nhân, bác sĩ, admin/lễ tân, chatbot AI và email/notification. |
| `activity-book-appointment.puml` | Quy trình bệnh nhân đặt lịch nha khoa. |
| `activity-appointment-management.puml` | Quy trình quản lý lịch hẹn: xác nhận, check-in, hoàn thành, đổi/hủy lịch. |
| `activity-chatbot-rag.puml` | Quy trình chatbot AI tìm dữ liệu DB/Knowledge và trả lời. |
| `class-domain-model.puml` | Sơ đồ lớp/domain model từ các Mongoose model chính. |
| `sequence-book-appointment.puml` | Trình tự đặt lịch giữa patient UI, API, MongoDB, email và notification. |
| `sequence-admin-schedule.puml` | Trình tự admin phân ca làm việc cho bác sĩ. |
| `sequence-doctor-exam-result.puml` | Trình tự bác sĩ khám và nhập kết quả khám. |
| `sequence-chatbot-rag.puml` | Trình tự chatbot AI/RAG xử lý câu hỏi. |

## Cách render

Nếu đã cài PlantUML:

```bash
plantuml docs/uml/*.puml
```

Xuất SVG:

```bash
plantuml -tsvg docs/uml/*.puml
```

Nếu dùng VS Code, có thể cài extension **PlantUML**, mở từng file `.puml` và chọn preview/export.

## Ghi chú thiết kế

- Sơ đồ lớp dùng collection/model thật: `User`, `Patient`, `Doctor`, `Service`, `Schedule`, `Appointment`, `ExamResult`, `Knowledge`, `KnowledgeDocument`, `ChatSession`, `Notification`, `Settings`.
- `Schedule.doctorId` đang tham chiếu `User` của bác sĩ, còn `Appointment.doctorId` tham chiếu `Doctor`.
- Chatbot ưu tiên dữ liệu nghiệp vụ từ DB khi có dữ liệu phù hợp; Knowledge/RAG dùng để bổ sung nội dung tư vấn, quy trình, chăm sóc và FAQ.
- Các sơ đồ này không thay đổi code runtime, chỉ là tài liệu mô tả hệ thống.
