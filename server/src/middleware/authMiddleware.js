import { StatusCodes } from "http-status-codes";
import jwt from "jsonwebtoken";
import User from "../model/User.js";
import dotenv from "dotenv";

dotenv.config();

const verifyAccessToken = (passRole = ["user", "admin"]) => {
    return async (req, res, next) => {
        try {
            const authHeader = req.headers.authorization;
            if (!authHeader) {
                return res.status(StatusCodes.UNAUTHORIZED).json({
                    success: false,
                    message: "Missing token"
                });
            }

            const token = authHeader.startsWith("Bearer ")
                ? authHeader.slice(7)
                : authHeader;

            const decoded = jwt.verify(token, process.env.SECRET_KEY);
            if (!decoded) {
                return res.status(StatusCodes.UNAUTHORIZED).json({
                    success: false,
                    message: "Invalid token"
                });
            }

            const user = await User.findById(decoded.userId ?? decoded.id);
            if (!user) {
                return res.status(StatusCodes.UNAUTHORIZED).json({
                    success: false,
                    message: "Invalid or expired token"
                });
            }

            req.user = user;
            req.token = token;

            const role = req.user.role;
            if (!passRole.includes(role)) {
                return res.status(StatusCodes.FORBIDDEN).json({
                    success: false,
                    message: "You're not authorized to access this resource"
                });
            }

            return next();
        } catch (error) {
            if (["JsonWebTokenError", "TokenExpiredError", "NotBeforeError"].includes(error.name)) {
                return res.status(StatusCodes.UNAUTHORIZED).json({
                    success: false,
                    message: "Invalid or expired token"
                });
            }

            return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
                success: false,
                message: error.message
            });
        }
    }
}

export const authMiddleware = verifyAccessToken();
export default verifyAccessToken;
