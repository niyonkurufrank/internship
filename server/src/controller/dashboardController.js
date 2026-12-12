import { StatusCodes } from "http-status-codes";
import Goal from "../model/Goal.js";
import Deposit from "../model/Deposit.js";

export const getDashboard = async (req, res) => {
    try {
        const userId = req.user._id;

        const goals = await Goal.find({ user: userId });

        const totalGoals = goals.length;
        const activeGoals = goals.filter(g => g.status === "active").length;
        const completedGoals = goals.filter(g => g.status === "completed").length;

        const totalSavings = goals.reduce((sum, goal) => sum + goal.currentAmount, 0);

        const totalTarget = goals.reduce((sum, goal) => sum + goal.targetAmount, 0);

        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        const monthlyDeposits = await Deposit.aggregate([
            {
                $match: {
                    user: req.user._id,
                    createdAt: { $gte: sixMonthsAgo }
                }
            },
            {
                $group: {
                    _id: {
                        year: { $year: "$createdAt" },
                        month: { $month: "$createdAt" }
                    },
                    total: { $sum: "$amount" }
                }
            },
            { $sort: { "_id.year": 1, "_id.month": 1 } }
        ]);

        const recentGoals = await Goal.find({ user: userId })
            .sort({ createdAt: -1 })
            .limit(5);

        res.status(StatusCodes.OK).json({
            success: true,
            dashboard: {
                totalSavings,
                totalTarget,
                totalGoals,
                activeGoals,
                completedGoals,
                monthlyDeposits,
                recentGoals
            }
        });

    } catch (error) {
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            success: false,
            message: error.message
        });
    }
};