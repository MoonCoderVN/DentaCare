/**
 * Script tạo tài khoản Admin mặc định cho DentaCare-MERN
 * Chạy: node seed-admin.js
 */

import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

dotenv.config({ path: "./src/../.env" });

const MONGODB_URI = process.env.MONGODB_URI;

const userSchema = new mongoose.Schema({
    fullName: String,
    email: { type: String, unique: true },
    password: { type: String, select: false },
    phone: String,
    role: { type: String, enum: ["patient", "doctor", "admin"], default: "patient" },
    isActive: { type: Boolean, default: true },
    avatar: String,
}, { timestamps: true });

const User = mongoose.model("User", userSchema);

async function seedAdmin() {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log("✅ Connected to MongoDB");

        // Kiểm tra xem admin đã tồn tại chưa
        const existingAdmin = await User.findOne({ email: "admin@dentacare.com" });

        if (existingAdmin) {
            console.log("⚠️  Admin đã tồn tại:");
            console.log("   Email   : admin@dentacare.com");
            console.log("   Password: Admin@123456");
            await mongoose.disconnect();
            return;
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash("Admin@123456", salt);

        // Tạo admin
        await User.create({
            fullName: "Super Admin",
            email: "admin@dentacare.com",
            password: hashedPassword,
            phone: "0900000000",
            role: "admin",
            isActive: true,
        });

        console.log("🎉 Tạo tài khoản Admin thành công!");
        console.log("─────────────────────────────────");
        console.log("   Email   : admin@dentacare.com");
        console.log("   Password: Admin@123456");
        console.log("─────────────────────────────────");
        console.log("Hãy đổi mật khẩu sau khi đăng nhập lần đầu!");

    } catch (error) {
        console.error("❌ Lỗi:", error.message);
    } finally {
        await mongoose.disconnect();
        console.log("🔌 Disconnected from MongoDB");
    }
}

seedAdmin();
