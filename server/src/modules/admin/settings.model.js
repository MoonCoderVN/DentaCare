import mongoose from "mongoose";

const settingsSchema = new mongoose.Schema(
  {
    // Singleton: chỉ có 1 document duy nhất
    singleton: { type: String, default: "clinic", unique: true },

    // Thông tin phòng khám
    clinicName: { type: String, default: "DentaCare" },
    address:    { type: String, default: "" },
    phone:      { type: String, default: "" },
    email:      { type: String, default: "" },
    openTime:   { type: String, default: "08:00" },
    closeTime:  { type: String, default: "17:00" },
    workDays:   { type: String, default: "Thứ 2 - Thứ 7" },
    description: { type: String, default: "" },

    // Cấu hình thông báo
    emailNotify:         { type: Boolean, default: true },
    smsNotify:           { type: Boolean, default: false },
    appointmentReminder: { type: Boolean, default: true },
    marketingEmails:     { type: Boolean, default: false },
  },
  { timestamps: true }
);

const Settings = mongoose.model("Settings", settingsSchema);
export default Settings;
