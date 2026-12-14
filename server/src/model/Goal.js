import mongoose from "mongoose";

const goalSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    name: {
        type: String,
        required: [true, "Goal name is required"],
        trim: true
    },
    category: {
        type: String,
        enum: ["Education", "Traveling", "Emergency", "Equipment", "Other"],
        default: "Other"
    },
    targetAmount: {
        type: Number,
        required: [true, "Target amount is required"],
        min: 1
    },
    currentAmount: {
        type: Number,
        default: 0
    },
    deadline: {
        type: Date,
        required: [true, "Deadline is required"]
    },
    status: {
        type: String,
        enum: ["active", "completed"],
        default: "active"
    },date: {
        type: Date,
        default: Date.now
    }
});

const Goal = mongoose.model("Goal", goalSchema);

export default Goal;