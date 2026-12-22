const User = require("../Models/User");
const mailSender = require("../utils/mailSender");
const bcrypt = require('bcrypt')
const crypto = require("crypto");

//resetPasswordToken
const resetPasswordToken = async (req,res) =>{
    let email;
    let token;
    try{
        email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
        if (!email) {
            return res.status(400).json({ success: false, message: "Email is required" });
        }

        const user = await User.findOne({email});
        if(!user){
            return res.status(401).json({
                success:false,
                message:"User not registered"
            });
        }

        token = crypto.randomBytes(20).toString("hex");
        
        await User.findOneAndUpdate(
            { email },
            { token, resetPasswordExpires: Date.now() + 5 * 60 * 1000 },
            { new: true }
        );

        const URL = `${process.env.FRONTEND_URL || "http://localhost:5173"}/update-password/${token}`;

        await mailSender(email,"Password Reset link from chitChat : ",URL);

        return res.json({
            success:true,
            message:"Reset Password email sent successfully"
        });
    }
    catch(err){
        if (email && token) {
            try {
                await User.updateOne(
                    { email, token },
                    { $unset: { token: "", resetPasswordExpires: "" } }
                );
            } catch (cleanupError) {
                console.error("Failed to clear unused password reset token:", cleanupError.message);
            }
        }
        console.error("Password reset email failed:", err.message);
        return res.status(500).json({
            success:false,
            message:"Unable to send password reset email"
        });
    }
}

//resetPassword
const resetPassword = async (req,res) => {
    try{
        
        const {password,confirmPassword,token} = req.body || {};

        if (typeof token !== "string" || !token || typeof password !== "string" || password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "A valid reset token and a password of at least 8 characters are required",
            });
        }

        if(password !== confirmPassword){
            return res.status(400).json({
                success:false,
                message:"Password and confirmPassword do not match"
            });
        }

        const userDetails = await User.findOne({
            token,
            resetPasswordExpires: { $gt: new Date() },
        });

        if(!userDetails){
            return res.status(400).json({
                success:false,
                message:"Reset token is invalid or expired"
            });
        }

        const hashedPassword = await bcrypt.hash(password,10);

        const updatedUser = await User.findOneAndUpdate(
            {
                _id: userDetails._id,
                token,
                resetPasswordExpires: { $gt: new Date() },
            },
            {
                $set: { password: hashedPassword },
                $unset: { token: "", resetPasswordExpires: "" },
            }
        );

        if (!updatedUser) {
            return res.status(400).json({
                success: false,
                message: "Reset token is invalid or expired",
            });
        }

        return res.json({
            success:true,
            message:"Password reset successfully"
        });

    }
    catch(err){
        console.error("Password reset failed:", err.message);
        return res.status(500).json({
            success:false,
            message:"Unable to reset password"
        });
    }
}

module.exports = {resetPassword,resetPasswordToken}