import { StatusCodes } from "http-status-codes";
import Goal from "../model/Goal.js";
import Deposit from "../model/Deposit.js";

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
        const { name, targetAmount, deadline } = req.body;

        if (!name || !targetAmount || !deadline) {
            return res.status(StatusCodes.BAD_REQUEST).json({
                success: false,
                message: "Please provide name, targetAmount and deadline"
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
            name,
            targetAmount,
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

        let sort = { createdAt: -1 };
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
        const { name, targetAmount, deadline } = req.body;

        const deadlineValidation = validateDeadline(deadline);
        if (deadlineValidation.error) {
            return res.status(StatusCodes.BAD_REQUEST).json({
                success: false,
                message: deadlineValidation.error
            });
        }

        const goal = await Goal.findOneAndUpdate(
            { _id: req.params.id, user: req.user._id },
            { name, targetAmount, deadline: deadlineValidation.date },
            { new: true, runValidators: true }
        );

        if (!goal) {
            return res.status(StatusCodes.NOT_FOUND).json({
                success: false,
                message: "Goal not found"
            });
        }

        if (goal.currentAmount >= goal.targetAmount) {
            goal.status = "completed";
            await goal.save();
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