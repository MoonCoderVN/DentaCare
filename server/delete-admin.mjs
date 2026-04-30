import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();
await mongoose.connect(process.env.MONGODB_URI);
const result = await mongoose.connection.collection("users").deleteOne({ role: "admin" });
console.log("Deleted:", result.deletedCount, "admin(s)");
await mongoose.disconnect();
