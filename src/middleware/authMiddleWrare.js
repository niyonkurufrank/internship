import { statusCodes } from "http-status-codes";
import jwt from "jsonwebtoken";
import User from "../models/user.js";
import dotenv from "dotenv";

dotenv.config();

const verifyAccessToken = (passRole) => {
    return async (req, res, next) => {
        try {
            const authHeader = req.headers.authorization;
            if (!authHeader) {
                return res.status(statusCodes.UNAUTHORIZED).json({
                    success: false,
                    message: "Missing token"
                });
            }

            const token = authHeader.startsWith("Bearer ")
                ? authHeader.slice(7)
                : authHeader;

            const decoded = jwt.verify(token, process.env.SECRET_KEY);
            if (!decoded) {
                return res.status(statusCodes.UNAUTHORIZED).json({
                    success: false,
                    message: "Invalid token"
                });
            }

            const user = await User.findById(decoded.id);
            if (!user) {
                return res.status(statusCodes.NOT_FOUND).json({
                    success: false,
                    message: "User not found"
                });
            }

            req.user = user;
            req.token = token;

            const role = req.user.role;
            if (!passRole.includes(role)) {
                return res.status(statusCodes.FORBIDDEN).json({
                    success: false,
                    message: "You're not authorized to access this resource"
                });
            }

            return next();
        } catch (error) {
            console.log(error);
            return res.status(statusCodes.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: "Invalid or expired token",
                error: error.message
            })
        }
    }
}

export default verifyAccessToken;
