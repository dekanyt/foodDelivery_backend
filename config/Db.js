import mongoose from "mongoose";

export const connecDB = async () => {
  try {
    // Prevent multiple connections
    if (mongoose.connection.readyState >= 1) {
      console.log("Database already connected");
      return;
    }

    await mongoose.connect(process.env.DBURL);
    console.log("Db Connected");
  } catch (error) {
    console.error("Database connection error:", error.message);
    process.exit(1);
  }
};
