import Settings from "./settings.model.js";
import { emitPublic, emitToRole } from "../../realtime/socket.js";

const publicFields = ({
  clinicName,
  address,
  phone,
  email,
  openTime,
  closeTime,
  workDays,
  description,
}) => ({
  clinicName,
  address,
  phone,
  email,
  openTime,
  closeTime,
  workDays,
  description,
});

// GET /admin/settings
export const getSettings = async (req, res, next) => {
  try {
    let settings = await Settings.findOne({ singleton: "clinic" });
    if (!settings) {
      settings = await Settings.create({ singleton: "clinic" });
    }
    res.json({ success: true, data: settings });
  } catch (err) {
    next(err);
  }
};

// GET /settings/public
export const getPublicSettings = async (req, res, next) => {
  try {
    let settings = await Settings.findOne({ singleton: "clinic" });
    if (!settings) {
      settings = await Settings.create({ singleton: "clinic" });
    }
    res.json({ success: true, data: publicFields(settings) });
  } catch (err) {
    next(err);
  }
};

// PUT /admin/settings
export const updateSettings = async (req, res, next) => {
  try {
    const allowed = [
      "clinicName", "address", "phone", "email",
      "openTime", "closeTime", "workDays", "description",
      "emailNotify", "smsNotify", "appointmentReminder", "marketingEmails",
    ];
    const update = {};
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) update[field] = req.body[field];
    });

    const settings = await Settings.findOneAndUpdate(
      { singleton: "clinic" },
      { $set: update },
      { upsert: true, new: true, runValidators: true }
    );
    emitToRole("admin", "settings:changed", { action: "updated" });
    emitPublic("settings:changed", { action: "updated" });
    emitPublic("public:landing-changed", { source: "settings", action: "updated" });
    res.json({ success: true, data: settings, message: "Đã lưu cài đặt" });
  } catch (err) {
    next(err);
  }
};
