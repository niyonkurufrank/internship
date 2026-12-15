import { StatusCodes } from "http-status-codes";
import Goal from "../model/Goal.js";
import Deposit from "../model/Deposit.js";

const GOAL_CATEGORIES = ["Education", "Traveling", "Emergency", "Equipment", "Other"];

const validateDeadline = (value) => {
    if (typeof value !== "string" || !value.trim()) {
        return { error: "Please provide a valid deadline" };
    }

    const parsedDate = new Date(value);
    if (
        Number.isNaN(parsedDate.getTime()) ||
        (/^\d{4}-\d{2}-\d{2}$/.test(value) && parsedDate.toISOString().slice(0, 10) !== value)
    ) {
        return { error: "Please provide a valid deadline" };
    }

    const deadline = new Date(Date.UTC(
        parsedDate.getUTCFullYear(),
        parsedDate.getUTCMonth(),
        parsedDate.getUTCDate()
    ));
    const today = new Date();
    const todayStart = new Date(Date.UTC(
        today.getUTCFullYear(),
        today.getUTCMonth(),
        today.getUTCDate()
    ));
    const latestAllowed = new Date(todayStart);
    latestAllowed.setUTCFullYear(latestAllowed.getUTCFullYear() + 6);

    if (deadline < todayStart) {
        return { error: "Deadline cannot be in the past" };
    }

    if (deadline > latestAllowed) {
        return { error: "Deadline cannot be more than 6 years in the future" };
    }

    return { date: deadline };
};

export const createGoal = async (req, res) => {
    try {
        const { name, targetAmount, deadline, category = "Other" } = req.body;
        const numericTarget = Number(targetAmount);

        if (typeof name !== "string" || !name.trim()) {
            return res.status(StatusCodes.BAD_REQUEST).json({
                success: false,
                message: "Goal name is required"
            });
        }

        if (!Number.isFinite(numericTarget) || numericTarget < 1) {
            return res.status(StatusCodes.BAD_REQUEST).json({
                success: false,
                message: "Target amount must be at least 1"
            });
        }

        if (!deadline) {
            return res.status(StatusCodes.BAD_REQUEST).json({
                success: false,
                message: "Deadline is required"
            });
        }

        if (!GOAL_CATEGORIES.includes(category)) {
            return res.status(StatusCodes.BAD_REQUEST).json({
                success: false,
                message: "Please provide a valid goal category"
            });
        }

        const deadlineValidation = validateDeadline(deadline);
        if (deadlineValidation.error) {
            return res.status(StatusCodes.BAD_REQUEST).json({
                success: false,
                message: deadlineValidation.error
            });
        }

        const goal = await Goal.create({
            user: req.user._id,
            name: name.trim(),
            category,
            targetAmount: numericTarget,
            deadline: deadlineValidation.date
        });

        res.status(StatusCodes.CREATED).json({
            success: true,
            message: "Goal created successfully",
            goal
        });

    } catch (error) {
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            success: false,
            message: error.message
        });
    }
};

export const getGoals = async (req, res) => {
    try {
        const { status, sortBy } = req.query;

        let filter = { user: req.user._id };
        if (status) {
            filter.status = status;
        }

        let sort = { date: -1 };
        if (sortBy === "deadline") sort = { deadline: 1 };
        if (sortBy === "progress") sort = { currentAmount: -1 };

        const goals = await Goal.find(filter).sort(sort);

        res.status(StatusCodes.OK).json({
            success: true,
            count: goals.length,
            goals
        });

    } catch (error) {
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            success: false,
            message: error.message
        });
    }
};

export const getGoalById = async (req, res) => {
    try {
        const goal = await Goal.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!goal) {
            return res.status(StatusCodes.NOT_FOUND).json({
                success: false,
                message: "Goal not found"
            });
        }

        res.status(StatusCodes.OK).json({
            success: true,
            goal
        });

    } catch (error) {
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            success: false,
            message: error.message
        });
    }
};

export const updateGoal = async (req, res) => {
    try {
        const { name, targetAmount, deadline, category } = req.body;
        const numericTarget = Number(targetAmount);

        if (typeof name !== "string" || !name.trim() || !Number.isFinite(numericTarget) || numericTarget < 1) {
            return res.status(StatusCodes.BAD_REQUEST).json({
                success: false,
                message: "Please provide a valid name and target amount"
            });
        }

        const deadlineValidation = validateDeadline(deadline);
        if (deadlineValidation.error) {
            return res.status(StatusCodes.BAD_REQUEST).json({
                success: false,
                message: deadlineValidation.error
            });
        }

        const existingGoal = await Goal.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!existingGoal) {
            return res.status(StatusCodes.NOT_FOUND).json({
                success: false,
                message: "Goal not found"
            });
        }

        const updatedCategory = category === undefined
            ? existingGoal.category || "Other"
            : category;

        if (!GOAL_CATEGORIES.includes(updatedCategory)) {
            return res.status(StatusCodes.BAD_REQUEST).json({
                success: false,
                message: "Please provide a valid goal category"
            });
        }

        if (numericTarget < existingGoal.currentAmount) {
            return res.status(StatusCodes.BAD_REQUEST).json({
                success: false,
                message: "Target amount cannot be less than the amount already saved"
            });
        }

        if (existingGoal.status === "completed" && numericTarget !== existingGoal.targetAmount) {
            return res.status(StatusCodes.BAD_REQUEST).json({
                success: false,
                message: "A completed goal cannot be reopened by changing its target amount"
            });
        }

        const goal = await Goal.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user._id,
                $expr: {
                    $lte: [{ $ifNull: ["$currentAmount", 0] }, numericTarget]
                }
            },
            [{
                $set: {
                    name: name.trim(),
                    category: updatedCategory,
                    targetAmount: numericTarget,
                    deadline: deadlineValidation.date,
                    status: {
                        $cond: [
                            { $gte: [{ $ifNull: ["$currentAmount", 0] }, numericTarget] },
                            "completed",
                            "active"
                        ]
                    }
                }
            }],
            { new: true, updatePipeline: true }
        );

        if (!goal) {
            return res.status(StatusCodes.BAD_REQUEST).json({
                success: false,
                message: "Target amount cannot be less than the amount already saved"
            });
        }

        res.status(StatusCodes.OK).json({
            success: true,
            message: "Goal updated successfully",
            goal
        });

    } catch (error) {
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            success: false,
            message: error.message
        });
    }
};

export const deleteGoal = async (req, res) => {
    try {
        const goal = await Goal.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id
        });

        if (!goal) {
            return res.status(StatusCodes.NOT_FOUND).json({
                success: false,
                message: "Goal not found"
            });
        }

        await Deposit.deleteMany({ goal: req.params.id });

        res.status(StatusCodes.OK).json({
            success: true,
            message: "Goal deleted successfully"
        });

    } catch (error) {
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            success: false,
            message: error.message
        });
    }
};