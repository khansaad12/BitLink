import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./connectDB/connection.js";
import urlRoutes from "./routes/url.js";
import authRoutes from "./routes/auth.js";
import cookieParser from "cookie-parser";
import urlController from "./controllers/url.js";
import analyticsRoute from "./routes/analytics.js";

dotenv.config();

const app = express();

app.use(express.json());
app.use(
  cors({
    origin: "https://url-shortner-pro.netlify.app",
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);

app.get("/", (req, res) => {
  res.json({ message: "success" });
});

app.use(cookieParser());
app.use("/api/url", urlRoutes);
app.use("/api", analyticsRoute);
app.use("/api/auth", authRoutes);

// short url handler (MUST be last)
app.get("/:id", urlController.getShortUrl);

app.listen(process.env.PORT,()=>{ 
  connectDB(); 
   console.log(`server is running on port ${process.env.PORT}`) 
   })
// Only DB connection here – Vercel handles the serverless function invocation


