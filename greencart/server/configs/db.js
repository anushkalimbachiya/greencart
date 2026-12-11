import mongoose from "mongoose";

// Increase buffering timeout for cold-start database operations
mongoose.set("bufferTimeoutMS", 30000);
mongoose.set("bufferCommands", true);

const cache = globalThis.__mongooseCache || {
    conn: null,
    promise: null,
    listenersAttached: false,
};
globalThis.__mongooseCache = cache;

const attachConnectionListeners = () => {
    if (cache.listenersAttached) return;
    cache.listenersAttached = true;

    mongoose.connection.on("connected", () => {
        console.log("DATABASE Connected");
    });

    mongoose.connection.on("error", (err) => {
        console.error("Mongoose connection error:", err.message);
    });
};

const connectDB = async () => {
    // Reuse active connection in warm serverless invocations
    if (mongoose.connection.readyState === 1) {
        return mongoose.connection;
    }

    if (!process.env.MONGODB_URL) {
        throw new Error("MONGODB_URL environment variable is not configured");
    }

    attachConnectionListeners();

    if (!cache.promise) {
        cache.promise = mongoose
            .connect(process.env.MONGODB_URL, {
                serverSelectionTimeoutMS: 10000,
                connectTimeoutMS: 10000,
                bufferCommands: true,
                autoIndex: true,
            })
            .then((mongooseInstance) => mongooseInstance);
    }

    try {
        cache.conn = await cache.promise;
        return cache.conn;
    } catch (error) {
        // Clear failed promise so subsequent requests can retry connecting
        cache.promise = null;
        console.error("Database Connection Failed:", error.message);
        throw error;
    }
};

export default connectDB;
