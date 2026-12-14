import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { StatusCodes } from "http-status-codes";
import User from "../model/User.js";
import { sendEmail } from "../utils/sendEmail.js";
import crypto from "crypto";

const createToken = (userId) => {
    return jwt.sign(
        { userId },
        process.env.SECRET_KEY,
        { expiresIn: "7d" }
    );
};
export const signup = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

        if (typeof name !== "string" || !name.trim() || !normalizedEmail || typeof password !== "string" || password.length < 6) {
            return res.status(StatusCodes.BAD_REQUEST).json({
                success: false,
                message: "Please provide a name, valid email and a password of at least 6 characters"
            });
        }

        const existingUser = await User.findOne({ email: normalizedEmail });
        if (existingUser) {
            return res.status(StatusCodes.BAD_REQUEST).json({
                success: false,
                message: "Email already exists, please login"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword
        });

        const token = createToken(user._id);

        res.status(StatusCodes.CREATED).json({
            success: true,
            message: "Account created successfully",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            success: false,
            message: error.message
        });
    }
};

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

        if (!normalizedEmail || typeof password !== "string" || !password) {
            return res.status(StatusCodes.BAD_REQUEST).json({
                success: false,
                message: "Please provide email and password"
            });
        }

        const user = await User.findOne({ email: normalizedEmail });
        if (!user) {
            return res.status(StatusCodes.UNAUTHORIZED).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const isPasswordCorrect = await bcrypt.compare(password, user.password);
        if (!isPasswordCorrect) {
            return res.status(StatusCodes.UNAUTHORIZED).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const token = createToken(user._id);

        res.status(StatusCodes.OK).json({
            success: true,
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            success: false,
            message: error.message
        });
    }
};

export const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

        if (!normalizedEmail) {
            return res.status(StatusCodes.BAD_REQUEST).json({
                success: false,
                message: "Please provide a valid email"
            });
        }

        const user = await User.findOne({ email: normalizedEmail });
        if (!user) {
            return res.status(StatusCodes.NOT_FOUND).json({
                success: false,
                message: "No user found with this email"
            });
        }

        const resetToken = crypto.randomBytes(32).toString("hex");
        user.resetPasswordToken = crypto.createHash("sha256").update(resetToken).digest("hex");
        user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000);
        await user.save();

        const frontendUrl = (process.env.FRONTEND_URL || "http://localhost:5173").replace(/\/+$/, "");
        const resetLink = `${frontendUrl}/reset-password?token=${encodeURIComponent(resetToken)}`;

        await sendEmail({
            to: user.email,
            subject: "Reset your Saving Tracker password",
            html: `
                <h2>Hello ${user.name},</h2>
                <p>You requested to reset your password. Click the link below:</p>
                <a href="${resetLink}">Reset Password</a>
                <p>This link expires in 1 hour.</p>
                <p>If you did not request this, ignore this email.</p>
            `
        });

        res.status(StatusCodes.OK).json({
            success: true,
            message: "Reset link sent to your email, please check your inbox"
        });

    } catch (error) {
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            success: false,
            message: error.message
        });
    }
};

export const resetPassword = async (req, res) => {
    try {
        const { token, password } = req.body;
        if (typeof token !== "string" || !token || typeof password !== "string" || password.length < 6) {
            return res.status(StatusCodes.BAD_REQUEST).json({
                success: false,
                message: "A reset token and a password of at least 6 characters are required"
            });
        }

        const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
        const user = await User.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpires: { $gt: new Date() }
        });

        if (!user) {
            return res.status(StatusCodes.BAD_REQUEST).json({
                success: false,
                message: "This password reset link is invalid or has expired"
            });
        }

        user.password = await bcrypt.hash(password, 10);
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;
        await user.save();

        return res.status(StatusCodes.OK).json({
            success: true,
            message: "Password reset successfully. You can now log in."
        });
    } catch (error) {
        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            success: false,
            message: error.message
        });
    }
};