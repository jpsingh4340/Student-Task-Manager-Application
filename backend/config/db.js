const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    //connects to the database using the connection string in .env
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected');
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
