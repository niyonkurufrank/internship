import express from "express";
import router from "./src/router/index.js";
import { connectDb } from "./src/database/db.js";
import dotenv from "dotenv";
import { StatusCodes } from "http-status-codes";
import cors from "cors";
import path from "node:path";
import { fileURLToPath } from "node:url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());

const port = process.env.PORT || 3000;

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));

app.use("/api/v1", router);

app.get("/health", (req, res) => {
    res.status(StatusCodes.OK).json({
        success: true,
        message: "Postgresql database connected successfully",
    });
});

const clientDistPath = path.join(__dirname, "../client/dist");

app.use(express.static(clientDistPath));

app.get("/{*path}", (req, res) => {
    if (req.path.startsWith("/api")) {
        return res.status(StatusCodes.NOT_FOUND).json({ message: "Route not found" });
    }

    res.sendFile(path.join(clientDistPath, "index.html"));
});

const startServer = async () => {
    try {
        await connectDb();

        app.listen(port, () => {
            console.log(`Server running on port ${port}`);
        });

    } catch (error) {
        console.log("Server failed to start:", error.message);
        process.exit(1);
    }
};

startServer();