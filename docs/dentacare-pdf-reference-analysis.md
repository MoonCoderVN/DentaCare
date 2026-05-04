# Khai Thac PDF Tham Khao Cho Do An DentaCare

Nguon tham khao: `E:\DATN_Tham khảo\DA_Đặt lịch phòng khám(1).pdf`.

De tai moi: **Website quan ly phong kham nha khoa tich hop chatbot AI**.

Tai lieu PDF goc la do an ve he thong dat lich kham benh truc tuyen, co the dung lam khung tham khao cho DentaCare ve cau truc bao cao, nghiep vu dat lich, actor, CSDL, giao dien va sequence diagram. Khi dua vao de tai moi, can chuyen ngu canh tu kham benh tong quat sang phong kham nha khoa, tu MySQL/Sequelize sang MongoDB/Mongoose, va bo sung phan chatbot AI/RAG.

## 1. Cau Truc Bao Cao Va Chuong Co The Dung

| Phan trong PDF | Muc do dung lai | Cach chinh cho DentaCare |
| --- | --- | --- |
| Loi mo dau | Dung mot phan | Viet lai theo boi canh so hoa phong kham nha khoa, dat lich truc tuyen, chatbot AI ho tro tu van va giam tai cho le tan. |
| Chuong I: Gioi thieu phat bieu bai toan | Dung khung chuong | Doi hien trang sang quy trinh phong kham nha khoa: benh nhan goi dien/den truc tiep dat lich, kho theo doi lich nha si, kho tu van dich vu, can nhac tai kham. |
| Muc hien trang | Dung y tuong | Neu van de: xep hang, trung lich, quan ly ho so thu cong, benh nhan khong ro dich vu nha khoa phu hop, le tan mat thoi gian tra loi cau hoi lap lai. |
| Muc tieu de tai | Dung khung | Muc tieu moi: quan ly nguoi dung, nha si, benh nhan, dich vu nha khoa, lich hen, ket qua kham, thong bao, chatbot AI tu van theo knowledge base. |
| Gioi han de tai | Dung va can bo sung | Neu ro chatbot khong chan doan/thay the nha si, khong xu ly cap cuu, thong tin chi mang tinh tham khao; he thong chi dat lich va quan ly phong kham. |
| Cong trinh lien quan | Dung mot phan | Co the tham khao BookingCare ve dat lich; bo sung cac he thong phong kham nha khoa, chatbot y te/FAQ va RAG chatbot. |
| Chuong II: Co so ly thuyet | Dung khung | Giu ReactJS, NodeJS, Express; thay Sequelize/MySQL bang MongoDB/Mongoose; bo sung JWT, Socket.IO, email reminder, AI chatbot, RAG, vector store/ChromaDB neu trinh bay dung project. |
| Chuong III: Phan tich he thong | Dung khung | Dung lai cach trinh bay use case va sequence; bo sung actor Admin/Le tan, Nha si, Benh nhan, Chatbot AI. |
| Chuong IV: Thiet ke CSDL | Dung y tuong | Chuyen bang quan he sang MongoDB collections, dung ObjectId ref va embedded subdocuments khi phu hop. |
| Chuong V: Giao dien chuc nang | Dung khung | Doi giao dien theo DentaCare: Admin dashboard, Doctor dashboard, Patient dashboard, booking, service, knowledge, chatbot. |
| Chuong VI: Ket luan - huong phat trien | Dung khung | Them ket qua ve chatbot AI, quan ly tri thuc nha khoa, nhac lich/tai kham; huong phat trien gom thanh toan online, danh gia nha si, chatbot co kiem duyet. |

De xuat muc luc moi:

1. **Chuong I: Gioi thieu va phat bieu bai toan**
   - Hien trang phong kham nha khoa.
   - Muc tieu de tai.
   - Pham vi va gioi han.
   - He thong lien quan.
2. **Chuong II: Co so ly thuyet va cong nghe**
   - MERN Stack: ReactJS, NodeJS, ExpressJS, MongoDB/Mongoose.
   - JWT va phan quyen.
   - Email notification/reminder.
   - Realtime notification voi Socket.IO.
   - Chatbot AI, RAG va knowledge base.
3. **Chuong III: Phan tich he thong**
   - Actor va use case.
   - Dac ta use case chinh.
   - Sequence diagram dat lich, tao lich, chatbot.
4. **Chuong IV: Thiet ke du lieu**
   - Collection MongoDB.
   - Quan he ObjectId/ref.
   - Rang buoc trang thai lich hen.
5. **Chuong V: Thiet ke giao dien va chuc nang**
   - Giao dien Admin, Nha si, Benh nhan, Chatbot.
6. **Chuong VI: Ket luan va huong phat trien**

## 2. Use Case Va Actor Ap Dung Duoc

### Actor Admin/Le Tan

Ap dung tu PDF:

- Quan ly nguoi dung.
- Quan ly bac si, doi thanh quan ly nha si.
- Quan ly lich kham.
- Quan ly phong kham/chuyen khoa, doi thanh quan ly dich vu nha khoa va thong tin phong kham.
- Xem danh sach lich hen.

Chinh cho DentaCare:

- Quan ly tai khoan theo role: `admin`, `doctor`, `patient`.
- Quan ly nha si: ho so, chuyen mon, giay phep, kinh nghiem, dich vu phu trach.
- Quan ly dich vu nha khoa: ten dich vu, mo ta, gia, thoi luong, danh muc.
- Quan ly lich lam viec theo ngay trong tuan va theo tuan cu the.
- Quan ly lich hen: xac nhan, doi lich, huy lich, check-in, hoan tat.
- Quan ly knowledge base chatbot: FAQ, dich vu, quy trinh, huong dan cham soc sau dieu tri, bang gia.
- Xem bao cao: so lich hen, doanh thu uoc tinh, dich vu pho bien, ty le huy lich.

### Actor Nha Si

Ap dung tu PDF:

- Chon/cap nhat lich kham.
- Xem lich hen cua benh nhan.
- Xac nhan lich kham.

Chinh cho DentaCare:

- Xem dashboard lich hom nay.
- Cap nhat lich lam viec.
- Xem danh sach benh nhan da dat lich.
- Cap nhat trang thai lich hen: `confirmed`, `in_progress`, `completed`, `cancelled`.
- Ghi ket qua kham: chan doan, dieu tri, don thuoc, ghi chu, lich tai kham.
- Gui email ket qua kham va nhac tai kham cho benh nhan.

### Actor Benh Nhan/Nguoi Dung

Ap dung tu PDF:

- Dang ky/dang nhap.
- Xem bac si/chuyen khoa.
- Dat lich kham.
- Nhan email xac nhan.
- Xem lich su dat lich.

Chinh cho DentaCare:

- Xem dich vu nha khoa.
- Chon dich vu, nha si, ngay va khung gio.
- Dat lich va theo doi trang thai.
- Doi/huy lich neu con trong thoi gian cho phep.
- Xem ket qua kham, don thuoc, lich tai kham.
- Hoi chatbot AI ve dich vu, quy trinh, bang gia, cham soc rang mieng, huong dan truoc/sau kham.

### Actor Chatbot AI

Phan nay can viet moi:

- Nhan cau hoi tu benh nhan.
- Truy xuat knowledge base nha khoa.
- Tra loi theo noi dung da kiem duyet.
- Goi y dich vu hoac huong dan dat lich khi cau hoi co nhu cau kham.
- Neu cau hoi co dau hieu nguy co/cap cuu, khuyen benh nhan lien he phong kham hoac co so y te gan nhat.
- Luu lich su hoi dap vao `ChatSession`.

## 3. Bang CSDL Co The Chuyen Sang MongoDB

Project DentaCare hien da dung MongoDB/Mongoose. Nen trinh bay trong bao cao bang collection thay vi bang quan he.

### Mapping tu PDF sang MongoDB

| Bang trong PDF | Collection DentaCare | Dung lai | Dieu chinh quan trong |
| --- | --- | --- | --- |
| `users` | `users` / model `User` | Cao | Gop `firstName`, `lastName` thanh `fullName`; `roleId` doi thanh enum `role`; `phonenumber` doi thanh `phone`; `image` doi thanh `avatar`; them `isActive`, token reset password, refresh token. |
| `schedules` | `schedules` / model `Schedule` | Cao | `doctorId` la ObjectId ref; `timeType` doi thanh `startTime`, `endTime`; `date` co the thay bang `dayOfWeek` va `weekStart`; `maxNumber` doi thanh `maxSlots`. |
| `booking` | `appointments` / model `Appointment` | Cao | `patientid` va `doctorId` doi thanh ObjectId ref; them `serviceId`; `statusId` doi thanh enum `status`; tach `date/timeType` thanh `appointmentDate`, `startTime`, `endTime`. |
| `histories` | `examresults` / model `ExamResult` | Trung binh | Doi sang ket qua kham nha khoa: `diagnosis`, `treatment`, `prescription`, `note`, `nextDate`, `reminderSent`. |
| `doctor_infor` | `doctors` / model `Doctor` | Cao | Doi `doctorId` thanh `userId`; `specialtyId` thay bang `specialization` hoac `services`; them `licenseNumber`, `bio`, `experience`, `rating`. |
| `specialties` | `services` / model `Service` | Trung binh | Trong nha khoa nen quan ly dich vu thay vi chuyen khoa; dung `name`, `description`, `price`, `duration`, `category`, `isActive`. |
| `clinic` | `settings` hoac `clinics` | Thap/Co dieu kien | Neu chi co mot phong kham, luu trong settings; neu nhieu chi nhanh, tao collection `clinics`. |
| `doctor_clinic_specialty` | Khong can rieng neu mot phong kham | Thap | Voi MongoDB co the ref truc tiep `Doctor.services`; chi tao collection trung gian khi he thong nhieu chi nhanh/phuc tap. |
| `markdowns` | `knowledge`, `doctors.bio`, `services.description` | Trung binh | Y tuong mo ta chi tiet dung duoc, nhung khong can copy schema HTML/Markdown nguyen ban. |
| `allcodes` | enum Mongoose hoac settings | Thap | Dung enum cho role, status, notification type, knowledge category; khong can copy bang `allcodes`. |

### Collection Nen Trinh Bay Trong Bao Cao

#### `User`

Muc dich: luu thong tin tai khoan va phan quyen.

Fields de xuat:

- `fullName: String`
- `email: String, unique`
- `password: String`
- `phone: String`
- `role: "patient" | "doctor" | "admin"`
- `isActive: Boolean`
- `avatar: String`
- `resetPasswordToken: String`
- `resetPasswordExpires: Date`
- `refreshToken: String`
- `createdAt`, `updatedAt`

#### `Patient`

Muc dich: luu thong tin ho so benh nhan.

Fields de xuat:

- `userId: ObjectId ref User`
- `dateOfBirth: Date`
- `gender: "male" | "female" | "other"`
- `address: String`
- `medicalHistory: [String]`
- `allergies: [String]`
- `createdAt`, `updatedAt`

#### `Doctor`

Muc dich: luu thong tin nha si.

Fields de xuat:

- `userId: ObjectId ref User`
- `specialization: String`
- `licenseNumber: String, unique`
- `bio: String`
- `rating: Number`
- `experience: Number`
- `services: [ObjectId ref Service]`
- `schedule: [{ dayOfWeek, startTime, endTime, isWorking }]`
- `createdAt`, `updatedAt`

#### `Service`

Muc dich: luu dich vu nha khoa.

Fields de xuat:

- `name: String`
- `description: String`
- `price: Number`
- `duration: Number`
- `category: String`
- `isActive: Boolean`
- `createdAt`, `updatedAt`

Vi du dich vu:

- Cao voi rang.
- Tram rang.
- Nho rang.
- Tay trang rang.
- Nieng rang.
- Dieu tri tuy.
- Kham tong quat.

#### `Schedule`

Muc dich: luu lich lam viec cua nha si.

Fields de xuat:

- `doctorId: ObjectId ref User`
- `dayOfWeek: Number`
- `startTime: String`
- `endTime: String`
- `maxSlots: Number`
- `weekStart: String | null`
- `createdAt`, `updatedAt`

#### `Appointment`

Muc dich: luu lich hen kham nha khoa.

Fields de xuat:

- `patientId: ObjectId ref User`
- `doctorId: ObjectId ref Doctor`
- `serviceId: ObjectId ref Service`
- `appointmentDate: Date`
- `startTime: String`
- `endTime: String`
- `status: "pending" | "confirmed" | "rescheduled" | "in_progress" | "completed" | "cancelled"`
- `notes: String`
- `diagnosis: String`
- `cancelReason: String`
- `cancelledBy: "patient" | "doctor" | "admin"`
- `cancelledAt: Date`
- `checkedInAt: Date`
- `hourReminderSent: Boolean`
- `createdAt`, `updatedAt`

#### `ExamResult`

Muc dich: luu ket qua kham, dieu tri va tai kham.

Fields de xuat:

- `appointmentId: ObjectId ref Appointment`
- `patientId: ObjectId ref User`
- `diagnosis: String`
- `treatment: String`
- `prescription: String`
- `note: String`
- `nextDate: Date`
- `reminderSent: Boolean`
- `createdAt`, `updatedAt`

#### `ChatSession`

Muc dich: luu lich su hoi dap chatbot.

Fields de xuat:

- `userId: ObjectId ref User`
- `messages: [{ role: "user" | "assistant", content: String, sentAt: Date }]`
- `isActive: Boolean`
- `createdAt`, `updatedAt`

#### `Knowledge`

Muc dich: luu tri thuc chatbot dang nhap tay/FAQ.

Fields de xuat:

- `title: String`
- `content: String`
- `category: "general" | "services" | "procedures" | "aftercare" | "faq" | "pricing"`
- `keywords: [String]`
- `isActive: Boolean`
- `source: String`
- `createdAt`, `updatedAt`

#### `KnowledgeDocument`

Muc dich: luu tai lieu upload phuc vu RAG.

Fields de xuat:

- `fileName: String`
- `fileUrl: String`
- `status: "pending" | "processing" | "completed" | "failed"`
- `chunksCreated: Number`
- `errorMessage: String`
- `uploadedBy: ObjectId ref User`
- `createdAt`, `updatedAt`

#### `Notification`

Muc dich: luu thong bao he thong.

Fields de xuat:

- `userId: ObjectId ref User`
- `type: "appointment" | "reminder" | "system"`
- `title: String`
- `message: String`
- `isRead: Boolean`
- `sentAt: Date`
- `createdAt`, `updatedAt`

## 4. Giao Dien Man Hinh Tham Khao Layout

### Admin

Tu PDF co the tham khao:

- Man hinh them/sua/xoa nguoi dung.
- Man hinh them thong tin bac si.
- Man hinh chon lich kham cho bac si.
- Man hinh them phong kham.
- Man hinh them chuyen khoa.

Chinh cho DentaCare:

- `AdminOverview`: tong quan so lich hen, benh nhan, nha si, doanh thu uoc tinh.
- `AdminUsersPage`: quan ly tai khoan va role.
- `AdminDoctorsPage`: quan ly nha si, chuyen mon, giay phep, dich vu phu trach.
- `AdminPatientsPage`: quan ly ho so benh nhan.
- `AdminServicesPage`: thay "chuyen khoa" bang "dich vu nha khoa".
- `AdminSchedulesPage`: tao lich lam viec nha si.
- `AdminAppointmentsPage`: loc/xac nhan/huy/doi lich hen.
- `AdminKnowledgePage`: them/sua/xoa tri thuc chatbot va upload tai lieu.
- `AdminReportsPage`: bao cao lich hen, dich vu, trang thai, thong ke.
- `AdminSettingsPage`: thong tin phong kham, cau hinh email/thong bao.

### Nha Si

Tu PDF co the tham khao:

- Man hinh chon lich kham.
- Man hinh xem lich hen cua benh nhan.
- Man hinh xac nhan lich kham.

Chinh cho DentaCare:

- `DoctorOverview`: lich hom nay, lich sap toi, thong bao can xu ly.
- `DoctorSchedulePage`: cap nhat lich lam viec.
- `DoctorPatientsPage`: xem danh sach benh nhan da tung kham.
- `DoctorResultsPage`: nhap chan doan, dieu tri, don thuoc, lich tai kham.
- `DoctorProfilePage`: cap nhat ho so nha si.

### Benh Nhan

Tu PDF co the tham khao:

- Trang chu.
- Danh sach chuyen khoa/co so y te/bac si.
- Chi tiet bac si va dat lich.
- Giao dien xac nhan lich hen.
- Email xac nhan lich hen.

Chinh cho DentaCare:

- `LandingPage`: gioi thieu phong kham, dich vu nha khoa, nha si, CTA dat lich.
- `PatientOverview`: lich sap toi, thong bao, ket qua moi.
- `PatientBookPage`: chon dich vu, nha si, ngay, gio va ghi chu.
- `PatientAppointmentsPage`: xem/huy/doi lich hen.
- `PatientHistoryPage`: lich su kham, ket qua, don thuoc, ngay tai kham.
- `PatientChatPage`: chat voi AI ve dich vu va cau hoi nha khoa.
- `ChatbotWidget`: chatbot noi tren cac trang public/patient.

### Email/Thong Bao

Tu PDF co the tham khao email xac nhan lich hen va email ket qua. Can chinh:

- Email xac nhan dat lich: ten benh nhan, dich vu, nha si, ngay gio, dia chi phong kham.
- Email thay doi/huy lich: ly do va thong tin lich moi neu co.
- Email ket qua kham: chan doan, dieu tri, don thuoc, ghi chu, ngay tai kham.
- Email nhac lich: gui truoc lich hen va truoc lich tai kham.

## 5. Sequence Diagram Co The Dung Lai

### Dat Lich Hen Nha Khoa

Dung lai y tuong tu sequence "dat lich hen" trong PDF, nhung them `Service` va MongoDB.

```mermaid
sequenceDiagram
    actor Patient as Benh nhan
    participant UI as React Client
    participant API as Express API
    participant DB as MongoDB
    participant Mail as Email Service
    participant Notify as Notification Service

    Patient->>UI: Chon dich vu, nha si, ngay va khung gio
    UI->>API: Gui yeu cau tao lich hen
    API->>DB: Kiem tra User, Doctor, Service va slot lich
    DB-->>API: Tra ve thong tin hop le
    API->>DB: Tao Appointment status=pending
    API->>Mail: Gui email xac nhan tiep nhan lich hen
    API->>Notify: Tao thong bao cho benh nhan/nha si
    API-->>UI: Tra ve lich hen da tao
    UI-->>Patient: Hien thi xac nhan dat lich
```

Dieu chinh trong bao cao:

- Database la MongoDB.
- Lich hen co `serviceId`.
- Trang thai ban dau la `pending`.
- Admin/nha si co the chuyen sang `confirmed`.

### Tao Lich Lam Viec Cho Nha Si

Dung lai y tuong tu sequence "tao lich hen" trong PDF, nhung doi thanh tao lich lam viec.

```mermaid
sequenceDiagram
    actor Admin as Admin/Le tan
    participant UI as React Admin
    participant API as Express API
    participant DB as MongoDB

    Admin->>UI: Chon nha si, ngay trong tuan, gio bat dau/ket thuc
    UI->>API: Gui cau hinh lich lam viec
    API->>DB: Kiem tra nha si ton tai
    API->>DB: Kiem tra trung lich
    API->>DB: Luu Schedule
    DB-->>API: Tra ve lich da luu
    API-->>UI: Cap nhat danh sach lich
    UI-->>Admin: Hien thi thong bao thanh cong
```

### Xac Nhan Va Hoan Tat Lich Kham

Phan nay nen viet moi tu nghiep vu DentaCare.

```mermaid
sequenceDiagram
    actor Dentist as Nha si
    participant UI as Doctor Dashboard
    participant API as Express API
    participant DB as MongoDB
    participant Mail as Email Service
    participant Notify as Notification Service

    Dentist->>UI: Mo lich hen cua benh nhan
    UI->>API: Cap nhat trang thai confirmed/in_progress/completed
    API->>DB: Cap nhat Appointment
    Dentist->>UI: Nhap chan doan, dieu tri, don thuoc, lich tai kham
    UI->>API: Luu ket qua kham
    API->>DB: Tao hoac cap nhat ExamResult
    API->>Mail: Gui ket qua kham va lich tai kham
    API->>Notify: Tao thong bao cho benh nhan
    API-->>UI: Tra ve ket qua da luu
```

### Chatbot AI Tu Van Nha Khoa

Can viet moi cho de tai co AI chatbot.

```mermaid
sequenceDiagram
    actor Patient as Benh nhan
    participant ChatUI as Chatbot UI
    participant API as Chat API
    participant Retriever as RAG Retriever
    participant KB as Knowledge Base
    participant LLM as AI Model
    participant DB as MongoDB

    Patient->>ChatUI: Nhap cau hoi ve dich vu/benh rang mieng
    ChatUI->>API: Gui message va sessionId
    API->>Retriever: Tim noi dung lien quan
    Retriever->>KB: Truy van knowledge/document chunks
    KB-->>Retriever: Tra ve ngu canh phu hop
    API->>LLM: Tao cau tra loi voi system prompt va ngu canh
    LLM-->>API: Tra ve cau tra loi
    API->>DB: Luu message vao ChatSession
    API-->>ChatUI: Tra ve cau tra loi va goi y dat lich neu can
    ChatUI-->>Patient: Hien thi cau tra loi
```

Quy tac can neu trong bao cao:

- Chatbot chi ho tro thong tin tham khao.
- Khong dua ra chan doan cuoi cung.
- Khuyen dat lich voi nha si khi co dau hieu dau, sung, chay mau, chan thuong hoac trieu chung keo dai.
- Cau tra loi dua tren knowledge base duoc admin kiem duyet.

## 6. Nhung Phan Can Viet Moi Cho Nha Khoa Va Chatbot

### Noi Dung Nghiep Vu Nha Khoa

Can viet moi:

- Mo ta bai toan quan ly phong kham nha khoa.
- Quy trinh dat lich kham rang.
- Quy trinh nha si tiep nhan, kham, ghi ket qua va hen tai kham.
- Danh sach dich vu nha khoa va thoi luong/gia tham khao.
- Quan ly ho so benh nhan, tien su benh, di ung.
- Quan ly ket qua kham, chan doan, dieu tri, don thuoc.

Goi y viet:

> He thong DentaCare duoc xay dung nham ho tro phong kham nha khoa quan ly tap trung cac nghiep vu dat lich, quan ly nha si, quan ly benh nhan, quan ly dich vu va ket qua kham. Benh nhan co the chu dong xem thong tin dich vu, lua chon nha si va dat lich truc tuyen. Nha si co the theo doi lich kham, cap nhat ket qua dieu tri va len lich tai kham. Admin/le tan quan ly toan bo du lieu van hanh va tri thuc cho chatbot AI.

### Noi Dung Chatbot AI

Can viet moi:

- Muc tieu chatbot: tra loi cau hoi thuong gap, tu van thong tin dich vu, huong dan dat lich.
- Gioi han: khong chan doan, khong thay the nha si, khong xu ly cap cuu.
- Kien truc RAG:
  - Admin tao knowledge hoac upload tai lieu.
  - He thong tach noi dung thanh chunks.
  - Retriever tim ngu canh lien quan.
  - AI sinh cau tra loi theo system prompt.
  - ChatSession luu lich su hoi dap.
- Use case Admin quan ly knowledge base.
- Use case Benh nhan hoi chatbot.

Goi y viet:

> Chatbot AI trong DentaCare duoc thiet ke theo huong RAG, su dung nguon tri thuc noi bo cua phong kham nhu FAQ, thong tin dich vu, quy trinh dieu tri va huong dan cham soc sau kham. Khi benh nhan dat cau hoi, he thong truy xuat noi dung lien quan tu knowledge base va sinh cau tra loi dua tren ngu canh da kiem duyet. Chatbot chi dong vai tro ho tro thong tin ban dau va dieu huong benh nhan den chuc nang dat lich khi can thiet.

### Noi Dung Ky Thuat

Can viet moi hoac thay the so voi PDF:

- MongoDB/Mongoose thay MySQL/Sequelize.
- JWT Authentication va role-based authorization.
- RESTful API cho user, doctor, patient, service, schedule, appointment, exam result, notification, chat.
- Socket.IO cho thong bao realtime neu trinh bay tinh nang nay.
- Email service cho xac nhan lich hen, nhac lich va ket qua kham.
- RAG chatbot voi knowledge base va chat session.

### Noi Dung Giao Dien

Can viet moi:

- Dashboard Admin DentaCare.
- Man hinh quan ly dich vu nha khoa.
- Man hinh quan ly knowledge chatbot.
- Trang chatbot cho benh nhan.
- Widget chatbot noi tren giao dien.
- Trang lich su kham va ket qua kham.
- Trang bao cao/thong ke.

### Noi Dung Ket Luan

Co the viet theo huong:

- Da xay dung duoc website quan ly phong kham nha khoa theo mo hinh MERN.
- He thong ho tro phan quyen Admin/Nha si/Benh nhan.
- Ho tro dat lich truc tuyen, quan ly lich lam viec, dich vu nha khoa, ket qua kham va thong bao.
- Tich hop chatbot AI ho tro tu van thong tin nha khoa dua tren knowledge base.
- Huong phat trien: thanh toan online, danh gia nha si, goi y lich hen thong minh, phan tich du lieu phong kham, mo rong chatbot voi nguon tri thuc chuyen mon duoc kiem duyet.

## 7. Goi Y Chinh Sua Theo Tung Phan Cua PDF

| Noi dung PDF | Nen sua thanh | Ly do |
| --- | --- | --- |
| "He thong dat lich kham benh" | "Website quan ly phong kham nha khoa tich hop chatbot AI" | Khop de tai moi. |
| "Benh vien", "co so y te" | "Phong kham nha khoa", "chi nhanh phong kham" | Dung dung mien nghiep vu. |
| "Bac si" | "Nha si" hoac "Bac si nha khoa" | Chuyen dung linh vuc nha khoa. |
| "Chuyen khoa" | "Dich vu nha khoa" | He thong nha khoa nen dat trong tam vao dich vu. |
| "Kham benh thong thuong" | "Kham rang, dieu tri rang mieng, tai kham" | Cu the hoa nghiep vu. |
| "MySQL, Sequelize" | "MongoDB, Mongoose" | Khop project DentaCare MERN. |
| `statusId`, `roleId`, `timeType` | enum Mongoose: `status`, `role`, `startTime/endTime` | Ro nghia va de trinh bay trong MongoDB. |
| Email xac nhan dat lich | Email xac nhan, email nhac lich, email ket qua kham | Day du workflow phong kham. |
| Sequence dat lich | Sequence dat lich co Service va Notification | Khop luong DentaCare. |
| Khong co chatbot | Them sequence chatbot AI/RAG | Diem moi cua de tai. |

## 8. Pham Vi Nen Neu Trong Bao Cao

Trong pham vi:

- Quan ly tai khoan va phan quyen.
- Quan ly nha si, benh nhan, dich vu, lich lam viec.
- Dat lich, xac nhan, huy/doi lich, hoan tat lich.
- Luu ket qua kham va lich tai kham.
- Gui email/thong bao.
- Chatbot AI tra loi cau hoi theo knowledge base.

Ngoai pham vi hoac gioi han:

- Chatbot khong chan doan benh va khong thay the nha si.
- Khong xu ly cap cuu nha khoa.
- Thanh toan online co the dua vao huong phat trien neu chua trien khai.
- Danh gia nha si va goi y lich hen thong minh co the dua vao huong phat trien.

## 9. Checklist Dua Vao Bao Cao

- [ ] Doi ten de tai va toan bo thuat ngu sang phong kham nha khoa.
- [ ] Viet lai hien trang, muc tieu, gioi han de tai.
- [ ] Cap nhat chuong cong nghe: MERN, MongoDB/Mongoose, JWT, email, Socket.IO, RAG chatbot.
- [ ] Ve lai use case voi 4 actor: Admin/Le tan, Nha si, Benh nhan, Chatbot AI.
- [ ] Chuyen CSDL sang MongoDB collections.
- [ ] Them sequence chatbot AI.
- [ ] Them man hinh Admin Knowledge va Patient Chat.
- [ ] Viet ro gioi han an toan cua chatbot.
- [ ] Cap nhat ket luan va huong phat trien theo DentaCare.
