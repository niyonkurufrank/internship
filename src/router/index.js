import express from "express";
import authRoutes from "./auth.js";
import goalRoutes from "./goals.js";
import depositRoutes from "./deposits.js";

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/goals", goalRoutes);
router.use("/deposits", depositRoutes);

export default router;