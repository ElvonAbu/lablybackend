import Userlogin from "../models/login.js";
// import {user_exist} from "../middlewares/signup.js";
import bcrypt from 'bcrypt';
import Users from "../models/signup.js";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";
dotenv.config();
const jwtkey=process.env.jwtkey;

const supabase=createClient(process.env.subapaseprojurl,process.env.supabasekey);

export async function login(req,res,next){
  const{email,password}=req.body;
  if(!email || !password){
    return res.status(400).json({
      message:"Email and password required"
    });
  }
  const {data,error}=await supabase.auth.signInWithPassword({
    email:email,
    password:password
  });

  if(error){
    return res.status(500).json({message:`Error coming from login ${error}`});
  }
  req.userdata=data;
  return next();
    
}


export async function getallusers(req,res,next){
    try{  
        const allusers=await Users.find()
        req.allusers=allusers;
        next();
    }
    catch(e){
      return res.status(500).json({message:"Coming from the getallusers middleware",error:e.message});
    }
}

export async function loginwithgoogle(req, res, next) {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      prompt: "consent",
    },
  });

  if (error) {
    return res.status(400).json({ message: `Error coming from googlelogin ${error}` });
  }

  return res.status(200).json({ url: data.url });
}