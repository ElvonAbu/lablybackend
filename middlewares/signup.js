import Users from "../models/signup.js";
import Otpmodel from "../models/otpmodel.js";
import bcrypt from 'bcrypt';
import{generateotp} from "./otp.js";
import dotenv from "dotenv";
import crypto from "crypto";
import { Resend } from "resend";
import { createClient } from "@supabase/supabase-js";
dotenv.config();

const supabase=createClient(process.env.subapaseprojurl,process.env.supabasekey);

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

const resend= new Resend(process.env.resendkey);

const saltrounds=10;

async function verifyotp(res,req,next){
    try{
    const {otp}=req.body;
    if(!otp){
        return res.status(400).json({message:"No OTP found"});
    }
    const exist=await Otpmodel.findOne({otp});
    if(exist){
        const userotp=exist.otp;
        const useremail=exist.email;
        const userpassword=await Users.findOne({useremail});
        const newpassword=userpassword.password;
        if(userotp || userotp===otp){
            await supabaseSignup(useremail,newpassword);
        }
        return res.status(201).json({message:"Sign Up successful"});

    }
    }
    catch(e){
        return res.status(500).json({
            message:`Error coming from verifyOTP backend ${e}`,
        });
    }

}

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

    const existing_user=await Users.findOne({Email:email.trim().toLowerCase()});
    return !!existing_user;

}

async function hashpassword(password){
    return await bcrypt.hash(password,saltrounds);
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

    const { email, password, confirmpassword } = req.body;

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

        const existinguser = await user_exist(email);

        if (existinguser) {

            return res.status(409).json({

                message: `User already exists. Try logging in with ${email}.`

            });

        }

        // const hashedPassword = (password, 10);

        const userotp = generateotp();

        const sent = await sendotp(userotp, email);

        if (!sent) {

            return res.status(500).json({

                message: "Failed to send OTP."

            });

        }

        const otpDetails = new Otpmodel({

            email: email,

            otp: userotp,

            password: password

        });

        await otpDetails.save();

        const newuser=new Users({
            email:email,
            password:password
        });
        await newuser.save();

        return res.status(200).json({

            message: "OTP sent successfully."

        });

    } catch (error) {

        return res.status(500).json({

            message: "Server Error",

            error: error.message

        });

    }

}




export async function verifyUser(email, password) {
    const user = await Users.findOne({
        email: email.trim().toLowerCase()
    });

    if (!user) {
        return "User does not exist";
    }

    const checkPassword = await bcrypt.compare(
        password,
        user.Password
    );

    if (!checkPassword) {
        return "Invalid password";
    }

    return user;
}