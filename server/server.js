import express from "express";
import router from "./src/router/index.js";
import { connectDb } from "./src/database/db.js";
import dotenv from "dotenv";
import { StatusCodes } from "http-status-codes";
import cors from "cors";

dotenv.config();

const app = express();
app.use(cors());

const port = process.env.PORT || 3000;

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));

app.use("/api/v1", router);

app.get("/", (req, res) => {
    res.status(StatusCodes.OK).json({
        success: true,
        message: "Postgresql database connected successfully",
    });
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