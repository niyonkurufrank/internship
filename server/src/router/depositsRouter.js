import express from "express";
import {
    addDeposit,
    getAllDeposits,
    getDepositsByGoal,
    deleteDeposit
} from "../controller/depositController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/:id", authMiddleware, addDeposit);
router.get("/", authMiddleware, getAllDeposits);
router.get("/:id", authMiddleware, getDepositsByGoal);
router.delete("/:goalId/:depositId", authMiddleware, deleteDeposit);

export default router;