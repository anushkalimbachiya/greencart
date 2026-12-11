import { v2 as cloudinary } from "cloudinary";

let isConfigured = false;

const connectcloudinary = () => {
    if (isConfigured) return;

    cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET,
        secure: true,
    });

    isConfigured = true;
    console.log("Cloudinary Configured:", {
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME ? "EXISTS" : "MISSING",
        api_key: process.env.CLOUDINARY_API_KEY ? "EXISTS" : "MISSING",
        api_secret: process.env.CLOUDINARY_API_SECRET ? "EXISTS" : "MISSING",
    });
};

export default connectcloudinary;
