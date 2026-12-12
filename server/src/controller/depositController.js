import { StatusCodes } from "http-status-codes";
import Deposit from "../model/Deposit.js";
import Goal from "../model/Goal.js";

export const addDeposit = async (req, res) => {
    try {
        const { amount, note } = req.body;
        const goalId = req.params.id;

        if (!amount || amount <= 0) {
            return res.status(StatusCodes.BAD_REQUEST).json({
                success: false,
                message: "Please provide a valid amount"
            });
        }

        const goal = await Goal.findOne({
            _id: goalId,
            user: req.user._id
        });

        if (!goal) {
            return res.status(StatusCodes.NOT_FOUND).json({
                success: false,
                message: "Goal not found"
            });
        }

        const deposit = await Deposit.create({
            user: req.user._id,
            goal: goalId,
            amount,
            note: note || ""
        });

        goal.currentAmount += amount;

        if (goal.currentAmount >= goal.targetAmount) {
            goal.status = "completed";
        }

        await goal.save();

        res.status(StatusCodes.CREATED).json({
            success: true,
            message: "Deposit added successfully",
            deposit,
            goal
        });

    } catch (error) {
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            success: false,
            message: error.message
        });
    }
};

export const getDepositsByGoal = async (req, res) => {
    try {
        const goalId = req.params.id;

        // Reba niba goal ari iyawe
        const goal = await Goal.findOne({
            _id: goalId,
            user: req.user._id
        });

        if (!goal) {
            return res.status(StatusCodes.NOT_FOUND).json({
                success: false,
                message: "Goal not found"
            });
        }

        const deposits = await Deposit.find({
            goal: goalId,
            user: req.user._id
        }).sort({ createdAt: -1 });

        res.status(StatusCodes.OK).json({
            success: true,
            count: deposits.length,
            deposits
        });

    } catch (error) {
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            success: false,
            message: error.message
        });
    }
};

export const deleteDeposit = async (req, res) => {
    try {
        const { goalId, depositId } = req.params;
        const goal = await Goal.findOne({ _id: goalId, user: req.user._id });

        if (!goal) {
            return res.status(StatusCodes.NOT_FOUND).json({
                success: false,
                message: "Goal not found"
            });
        }

        const deposit = await Deposit.findOneAndDelete({
            _id: depositId,
            goal: goalId,
            user: req.user._id
        });

        if (!deposit) {
            return res.status(StatusCodes.NOT_FOUND).json({
                success: false,
                message: "Deposit not found"
            });
        }

        goal.currentAmount = Math.max(0, goal.currentAmount - deposit.amount);
        goal.status = goal.currentAmount >= goal.targetAmount ? "completed" : "active";
        await goal.save();

        return res.status(StatusCodes.OK).json({
            success: true,
            message: "Deposit deleted successfully"
        });
    } catch (error) {
        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            success: false,
            message: error.message
        });
    }
};