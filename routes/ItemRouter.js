// import express from "express";
// import multer from "multer";
// import {
//   createItem,
//   getItem,
//   deleteItem,
// } from "../controllers/ItemController.js";

// const itemRouter = express.Router();

// // Type Here Multer Function To store Image

// const storage = multer.diskStorage({
//   destination: (req, file, cb) => cb(null, "uploads/"),
//   filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
// });

// const upload = multer({ storage });

// itemRouter.post("/", upload.single("image"), createItem);
// itemRouter.get("/", getItem);
// itemRouter.delete("/:id", deleteItem);

// export default itemRouter;

import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { createItem, getItem, deleteItem } from "../controllers/ItemController.js";

const itemRouter = express.Router();

// Ensure "uploads" folder exists
const uploadPath = "uploads";
if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath);
}

// Multer Storage Configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadPath),
  filename: (req, file, cb) =>
    cb(null, `${Date.now()}-${file.originalname}`),
});

// File Filter (only images)
const fileFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|webp/;
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowed.test(ext)) {
    cb(null, true);
  } else {
    cb(new Error("Only image files are allowed (jpg, jpeg, png, webp)"));
  }
};

const upload = multer({ storage, fileFilter });

// Routes
itemRouter.post("/", upload.single("image"), createItem);
itemRouter.get("/", getItem);
itemRouter.delete("/:id", deleteItem);

export default itemRouter;
