const mongoose = require("mongoose");
require("dotenv").config();
async function connectDB() {
    try {
        mongoose.connect(process.env.MONGO_URI);
        console.log("DB Connected");
    } catch (error) {
        console.error("Database connection error: ",error);
    }
}

module.exports = connectDB;