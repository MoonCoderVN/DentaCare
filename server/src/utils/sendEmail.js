import nodemailer from "nodemailer";

export const sendEmail = async (to, subject, html) => {
    if (!process.env.MAIL_USER || !process.env.MAIL_PASS) {
        console.warn("[Email] MAIL_USER / MAIL_PASS chưa được cấu hình — bỏ qua gửi email.");
        return false;
    }

    // ✅ Tạo transporter tại đây, lúc này env đã được load đầy đủ
    const transporter = nodemailer.createTransport({
        host: process.env.MAIL_HOST || "smtp.gmail.com",
        port: parseInt(process.env.MAIL_PORT || "587"),
        secure: false,
        auth: {
            user: process.env.MAIL_USER,
            pass: process.env.MAIL_PASS,
        },
        tls: {
            rejectUnauthorized: false,
        },
    });

    try {
        await transporter.sendMail({
            from: process.env.MAIL_FROM || `"DentaCare" <${process.env.MAIL_USER}>`,
            to,
            subject,
            html,
        });
        console.log(`[Email] Đã gửi "${subject}" → ${to}`);
        return true;
    } catch (err) {
        console.error(`[Email] Gửi thất bại (${to}):`, err.message);
        return false;
    }
};