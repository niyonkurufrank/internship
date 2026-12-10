import mongoose from "mongoose";

const depositSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    goal: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Goal",
        required: true
    },
    amount: {
        type: Number,
        required: [true, "Amount is required"],
        min: 1
    },
    note: {
        type: String,
        trim: true,
        default: ""
    },
    date: {
        type: Date,
        default: Date.now
    }
});

const Deposit = mongoose.model("Deposit", depositSchema);

export default Deposit;