import Users from "../models/signup.js";
import Otpmodel from "../models/otpmodel.js";
import bcrypt from 'bcrypt';
import{generateotp} from "./otp.js";
import dotenv from "dotenv";
import { Resend } from "resend";
import { createClient } from "@supabase/supabase-js";
import { request } from "express";
dotenv.config();

const supabase=createClient(process.env.subapaseprojurl,process.env.supabasepubkey);

async function supabaseSignup(email, password) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });
  if (error) {
    throw error;
  }

  return data;
}

const resend= new Resend(process.env.resendkey);

async function sendotp(otp,useremail){

 const { data, error } = await resend.emails.send({
    from: 'Lably <onboarding@mylably.com>',
    to: [useremail],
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

  return data;

}


export async function user_exist(email){
    const existing_user=await Users.findOne({email:email});
    return !!existing_user;
}

export async function signinwithgoogle(req, res, next) {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      prompt: "consent",
    },
  });

  if (error) {
    return res.status(500).json({
      message: "Error from backend",
    });
  }

  return res.status(200).json({
    url: data?.url,
  });
}



export async function signup(req, res, next) {

    const {email,password,confirmpassword} = req.body;
    console.log(req.body);

    if (!email || !password || !confirmpassword) {

        return res.status(400).json({

            message: "Some fields are missing"

        });

    }

    if (password !== confirmpassword) {

        return res.status(400).json({

            message: "Passwords do not match"

        });

    }

    try {

        const normalizedEmail = email;
        const existinguser = await user_exist(normalizedEmail);

        if (existinguser) {

            return res.status(409).json({

                message: `User already exists. Try logging in with ${email}.`

            });

        }

        const supabaseUser = await supabaseSignup(normalizedEmail, password);
        if (!supabaseUser?.user?.id) {
            return res.status(500).json({
                message: "Supabase did not return a user."
            });
        }

        const userotp = String(generateotp());
        const sent = await sendotp(userotp, normalizedEmail);

        if (!sent) {

            return res.status(500).json({

                message: "Failed to send OTP."

            });

        }

        const otpDetails = new Otpmodel({

            email: normalizedEmail,
            otpHash: await bcrypt.hash(userotp, 10),
            expiresAt: new Date(Date.now() + 10 * 60 * 1000)
        });

        await otpDetails.save();

        const newuser=new Users({
            email:normalizedEmail,
            supabaseUserId:supabaseUser.user.id
        });
        await newuser.save();

        return res.status(200).json({

            message: "OTP sent successfully."

        });

    } catch (error) {

        return res.status(500).json({

            message: "Server Error",

            error: error

        });

    }

}