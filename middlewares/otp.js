import dotenv from "dotenv";
import { Resend } from "resend";
import Otpmodel from "../models/otpmodel.js";
import Users from "../models/signup.js";
import crypto from "crypto";
import bcrypt from "bcrypt";
dotenv.config();

const resend= new Resend(process.env.resendkey);
// const transport=nodemailer.createTransport({
//  SES:{client,SendEmailCommand}
// });



export function generateotp() {
  const otp = crypto.randomInt(100000, 1000000);
  return otp;
} 



// export default async function sendotp(req, res, next) {
//   const otp=generateotp();
//   const email=req.email;
//   const { data, error } = await resend.emails.send({
//     from: 'Lably <onboarding@mylably.com>',
//     to: [email],
//     subject: 'OTP Verification',
//     html: `

//     <h2>Welcome to Lably!</h2>

//     <p>Your verification code is:</p>

//     <h1 style="letter-spacing:5px">${otp}</h1>

//     <p>This code expires in 10 minutes.</p>

//     <p>If you didn't request this, you can ignore this email.</p>

//   `,
//   });

//   if (error) {
//      console.log( error );
//      return null;
//   }

//   req.userdata=data;
//   next();
// }

export default async function VerifyOTP(req, res, next) {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({
                message: "Email and OTP are required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const otpRecord = await Otpmodel.findOne({
            email: normalizedEmail,
            expiresAt: { $gt: new Date() }
        });

        if (!otpRecord) {
            return res.status(400).json({
                message: "Invalid OTP"
            });
        }
        const validOtp = await bcrypt.compare(String(otp), otpRecord.otpHash);
        if (!validOtp) {
            return res.status(400).json({ message: "Invalid OTP" });
        }

        const user = await Users.findOne({ email: normalizedEmail });
        // console.log(`This is the user ${user}`);
        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        user.emailVerified = true;
        await user.save();
        await Otpmodel.deleteOne({ _id: otpRecord._id });

        req.user = user.email;

        next();

    } catch (e) {
        return res.status(500).json({
            message: `Error coming from VerifyOTP backend: ${e.message}`
        });
    }
}