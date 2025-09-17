import jwt from "jsonwebtoken";
import User from "../models/user.js";

const authMiddleware = async (req,res,next)=>{
try {
     const token = req.cookies.accessToken;
     console.log(token)
    if(token){

        const decode = jwt.verify(token,process.env.SECRET_KEY);
        const user = await User.findById(decode.id).select("-password");

        if(user){
            console.log("hi")
            req.user = user
        }

}    } catch (error) {
    // No token or invalid token → ignore and continue as guest
        console.warn("Optional auth skipped:", error.message);
}
    console.log("fi")
   next();
    }

export default authMiddleware;