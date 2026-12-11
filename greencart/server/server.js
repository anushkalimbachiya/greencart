import express from "express";
import mongoose from "mongoose";
import cookieParser from "cookie-parser";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import "dotenv/config";
import connectDB from "./configs/db.js";
import connectcloudinary from "./configs/Cloudinary.js";
import userRouter from "./routes/userRoute.js";
import productRouter from "./routes/productRoute.js";
import sellerRouter from "./routes/sellerRoute.js";
import cartRouter from "./routes/cartRouter.js";
import orderRouter from "./routes/orderRouter.js";
import addressRouter from "./routes/addressRouter.js";

// Set buffering timeout globally before models execute queries
mongoose.set("bufferTimeoutMS", 40000);
mongoose.set("bufferCommands", true);

const app = express();
const port = process.env.PORT || 4000;

// Trust Vercel / reverse-proxy headers for secure cookies
app.set("trust proxy", 1);

const normalizeOrigin = (url) => url.trim().replace(/\/+$/, "");

const allowedOrigins = [
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:3000",
    "https://greencart-rho-seven.vercel.app",
];

if (process.env.CLIENT_URL) {
    process.env.CLIENT_URL.split(",").forEach((url) => {
        const normalized = normalizeOrigin(url);
        if (normalized && !allowedOrigins.includes(normalized)) {
            allowedOrigins.push(normalized);
        }
    });
}

app.use(
    cors({
        origin: function (origin, callback) {
            if (!origin) return callback(null, true);
            const normalizedOrigin = normalizeOrigin(origin);
            if (allowedOrigins.includes(normalizedOrigin) || allowedOrigins.includes("*")) {
                return callback(null, true);
            }
            return callback(null, true); // Allow preview deployments with credentials
        },
        credentials: true,
    })
);

app.use(express.json());
app.use(cookieParser());

const ensureInitialized = async () => {
    connectcloudinary();
    await connectDB();
};

// Health check route
app.get("/", (req, res) => res.send("API is working"));

// Ensure database & Cloudinary are ready before handling any API route in serverless
app.use("/api", async (req, res, next) => {
    try {
        await ensureInitialized();
        next();
    } catch (error) {
        console.error("Service Initialization Error:", error.message);
        res.status(500).json({
            success: false,
            message: "Database connection failed. Please try again later.",
        });
    }
});

// API Routes
app.use("/api/user", userRouter);
app.use("/api/product", productRouter);
app.use("/api/seller", sellerRouter);
app.use("/api/cart", cartRouter);
app.use("/api/address", addressRouter);
app.use("/api/order", orderRouter);

// Error Handler
app.use((err, req, res, next) => {
    console.error("SERVER ERROR:", err);
    res.status(500).json({ success: false, message: err.message });
});

// Start HTTP server only when executed directly in local/standalone mode (never on Vercel)
const currentFilePath = fileURLToPath(import.meta.url);
const entryFilePath = process.argv[1] ? path.resolve(process.argv[1]) : "";
const isVercel = Boolean(process.env.VERCEL);

if (!isVercel && entryFilePath === currentFilePath) {
    ensureInitialized()
        .then(() => {
            console.log("Mongoose Connection State:", mongoose.connection.readyState);
            app.listen(port, "0.0.0.0", () => {
                console.log(`Server is running on http://localhost:${port}`);
            });
        })
        .catch((error) => {
            console.error("FATAL ERROR DURING STARTUP:", error);
            process.exit(1);
        });
}

export default app;
