import express from "express";
import {
    addDeposit,
    getDepositsByGoal
} from "../controller/depositController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/:id", authMiddleware, addDeposit);
router.get("/:id", authMiddleware, getDepositsByGoal);

export default router;