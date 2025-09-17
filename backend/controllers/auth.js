import User from "../models/user.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs"; // for password hashing
import dotenv from "dotenv";

dotenv.config();


// Cookie options
const cookieOptions = {
    httpOnly: true,
    secure: true,
    sameSite:"none",
    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
};

const signup = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // 1. Validate input
        if (!name || !email || !password) {
            return res.status(400).json({ status: "error", message: "All fields are required." });
        }

        // 2. Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ status: "error", message: "user already registered." });
        }

        // 3. Hash password before saving
        const hashedPassword = await bcrypt.hash(password, 10);

        // 4. Save user
        const user = new User({
            name,
            email,
            password: hashedPassword,
        });
        await user.save();

        // 5. Generate JWT
        const token = jwt.sign({ id: user._id }, process.env.SECRET_KEY, { expiresIn: "7d" });
        req.user = user;
        // 6. Send cookie & response
        res.cookie("accessToken", token, cookieOptions);
        res.status(201).json({
            status: "success",
            message: "Registered successfully.",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
            },
        });

    } catch (err) {
        console.error("Signup Error:", err.message);
        res.status(500).json({ status: "error", message: "Server error, please try again later." });
    }
};

const login = async (req, res) => {

    const { email, password } = req.body;
    try {
        if (!email || !password) {
            return res.status(400).json({ status: "error", message: "All fields are required" })
        }
        const user = await User.findOne({ email })
        if (!user) {
            return res.status(400).json({ status: "error", message: "Invalid email" })
        }
        const decryptPassword =await bcrypt.compare(password,user.password)
        if (!decryptPassword) {
            return res.status(400).json({ status: "error", message: "Invalid Credentails" })
        }

        const token = jwt.sign({ id: user._id }, process.env.SECRET_KEY, { expiresIn: "7d" });
        req.user = user;
        res.cookie("accessToken", token, cookieOptions);
        res.status(200).json({ status: "success", message: "login Successful.", user: {
                id: user._id,
                name: user.name,
                email: user.email,
            }, })
    } catch (error) {
        console.error("Signup Error:", error.message);
        res.status(500).json({ status: "error", message: "Server error, please try again later." });
    }

}



const logout = async (req, res) => {
  res.clearCookie("accessToken", {
    httpOnly: true,
    secure: true, 
    sameSite: "none",
    expires: new Date(0),
  });

  return res.status(200).json({
    status: "success",
    message: "Logged out successfully",
  });
};


export default { signup, login, logout };
