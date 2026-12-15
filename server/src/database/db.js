
import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const db = process.env.DATABASE_URL;

export const connectDb = async function startServer() {
    try {
        if(!db) {
            throw new Error("DATABASE_URL is missing in .env file");
      }
  
     await mongoose.connect(db);
  
      console.log("Database successfully connected");
  
     
    } catch (error) {
      console.error(
        "Failed to connect to database:",
        error.message
      );
  
      process.exit(1);
    }
  }
