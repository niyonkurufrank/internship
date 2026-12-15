import { StatusCodes } from "http-status-codes";
import Deposit from "../model/Deposit.js";
import Goal from "../model/Goal.js";

export const addDeposit = async (req, res) => {
    try {
        const { amount, note } = req.body;
        const goalId = req.params.id;
        const depositAmount = Number(amount);

        if (!Number.isFinite(depositAmount) || depositAmount < 1) {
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

        if (goal.status === "completed" || goal.currentAmount >= goal.targetAmount) {
            return res.status(StatusCodes.BAD_REQUEST).json({
                success: false,
                message: "This goal is already completed"
            });
        }

        if (depositAmount > goal.targetAmount - goal.currentAmount) {
            return res.status(StatusCodes.BAD_REQUEST).json({
                success: false,
                message: "Deposit amount exceeds the remaining goal amount"
            });
        }

        const updatedGoal = await Goal.findOneAndUpdate(
            {
                _id: goalId,
                user: req.user._id,
                status: "active",
                $expr: {
                    $lte: [
                        { $add: [{ $ifNull: ["$currentAmount", 0] }, depositAmount] },
                        "$targetAmount"
                    ]
                }
            },
            [{
                $set: {
                    currentAmount: {
                        $add: [{ $ifNull: ["$currentAmount", 0] }, depositAmount]
                    },
                    status: {
                        $cond: [
                            {
                                $gte: [
                                    { $add: [{ $ifNull: ["$currentAmount", 0] }, depositAmount] },
                                    "$targetAmount"
                                ]
                            },
                            "completed",
                            "active"
                        ]
                    }
                }
            }],
            { new: true, updatePipeline: true }
        );

        if (!updatedGoal) {
            return res.status(StatusCodes.BAD_REQUEST).json({
                success: false,
                message: "Deposit amount exceeds the remaining goal amount or the goal is already completed"
            });
        }

        let deposit;
        try {
            deposit = await Deposit.create({
                user: req.user._id,
                goal: goalId,
                amount: depositAmount,
                note: note || ""
            });
        } catch (error) {
            await Goal.updateOne(
                { _id: goalId, user: req.user._id },
                [{
                    $set: {
                        currentAmount: {
                            $subtract: [{ $ifNull: ["$currentAmount", 0] }, depositAmount]
                        },
                        status: {
                            $cond: [
                                {
                                    $gte: [
                                        { $subtract: [{ $ifNull: ["$currentAmount", 0] }, depositAmount] },
                                        "$targetAmount"
                                    ]
                                },
                                "completed",
                                "active"
                            ]
                        }
                    }
                }],
                { updatePipeline: true }
            );
            throw error;
        }

        res.status(StatusCodes.CREATED).json({
            success: true,
            message: "Deposit added successfully",
            deposit,
            goal: updatedGoal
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
        }).sort({ date: -1 });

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

export const getAllDeposits = async (req, res) => {
    try {
        const deposits = await Deposit.find({
            user: req.user._id
        }).sort({ date: -1 });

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