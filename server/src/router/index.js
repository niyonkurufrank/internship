import express from "express";
import authRoutes from "./authRouter.js";
import goalRoutes from "./goalsRouter.js";
import depositRoutes from "./depositsRouter.js";
import dashboardRoutes from "./dashboardRouter.js";

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/goals", goalRoutes);
router.use("/deposits", depositRoutes);
router.use("/dashboard", dashboardRoutes);

export default router;