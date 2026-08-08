import dotenv from "dotenv";
import axios from "axios";
import { Resend } from "resend";
import Otpmodel from "../models/otpmodel.js";
import Users from "../models/signup.js";
import crypto from "crypto";
import bcrypt from "bcrypt";
import { createClient } from "@supabase/supabase-js";
dotenv.config();

const saltRound=10;
const resend= new Resend(process.env.resendkey);
const supabase=createClient(process.env.subapaseprojurl,process.env.supabasepubkey);


async function supabaseSignup(email, password) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  if (error) {
    console.error(error);
    return null;
  }

  return data;
}
// const transport=nodemailer.createTransport({
//  SES:{client,SendEmailCommand}
// });



export function generateotp() {
  const otp = crypto.randomInt(100000, 1000000);
  return otp;
} 



export default async function sendotp(req, res, next) {
  const otp=generateotp();
  const email=req.email;
  const { data, error } = await resend.emails.send({
    from: 'Lably <onboarding@mylably.com>',
    to: [email],
    subject: 'OTP Verification',
    html: `

    <h2>Welcome to Lably!</h2>

    <p>Your verification code is:</p>

    <h1 style="letter-spacing:5px">${otp}</h1>

    <p>This code expires in 10 minutes.</p>

    <p>If you didn't request this, you can ignore this email.</p>

  `,
  });

  if (error) {
     console.log( error );
     return null;
  }

  req.userdata=data;
  next();
}

export async function VerifyOTP(req, res, next) {
    try {
        const { otp } = req.body;

        if (!otp) {
            return res.status(400).json({
                message: "No OTP found"
            });
        }

        const otpRecord = await Otpmodel.findOne({ otp:otp });

        if (!otpRecord) {
            return res.status(400).json({
                message: "Invalid OTP"
            });
        }
        const usermail=otpRecord.email;
        const user = await Users.findOne({
            email: usermail
        });
        // console.log(`This is the user ${user}`);
        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        await supabaseSignup(user.email, user.password);

        user.password = await bcrypt.hash(user.password, saltRound);
        await user.save()

        req.user = user.email;

        next();

    } catch (e) {
        return res.status(500).json({
            message: `Error coming from VerifyOTP backend: ${e.message}`
        });
    }
}