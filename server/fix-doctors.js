import mongoose from "mongoose";
import dotenv from "dotenv";
import dns from "dns";
import User from "./src/modules/user/user.model.js";
import Doctor from "./src/modules/doctor/doctor.model.js";

// Force use of Google/Cloudflare DNS for SRV record resolution (Fix for Windows DNS issues)
dns.setServers(["8.8.8.8", "1.1.1.1"]);

dotenv.config();

mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log("Connected to MongoDB.");
    
    const doctorUsers = await User.find({ role: "doctor" });
    console.log(`Found ${doctorUsers.length} users with role 'doctor'.`);
    
    let deletedCount = 0;
    for (const user of doctorUsers) {
      const doctorExists = await Doctor.findOne({ userId: user._id });
      if (!doctorExists) {
        console.log(`Found orphaned User with no Doctor profile: ${user.fullName} (${user.email}). Deleting User...`);
        await User.findByIdAndDelete(user._id);
        deletedCount++;
      }
    }
    
    console.log(`Finished fixing. Deleted ${deletedCount} orphaned user accounts.`);
    process.exit(0);
  })
  .catch((err) => {
    console.error("Error connecting to MongoDB", err);
    process.exit(1);
  });
