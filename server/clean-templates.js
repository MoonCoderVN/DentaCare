const mongoose = require('mongoose');
require('dotenv').config();

const MONGO_URI = "mongodb+srv://denta_care:denta_care@cluster0.9dnouiv.mongodb.net/DentaCare?retryWrites=true&w=majority";

const schema = new mongoose.Schema({ weekStart: String }, { strict: false });
const Schedule = mongoose.model('Schedule', schema);

async function cleanTemplates() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB.');
    
    const result = await Schedule.deleteMany({ weekStart: null });
    console.log(`Deleted ${result.deletedCount} recurring templates (weekStart: null).`);
    
    await mongoose.disconnect();
    console.log('Disconnected.');
  } catch (err) {
    console.error(err);
  }
}

cleanTemplates();
