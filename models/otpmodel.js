import mongoose from "mongoose";

const otp= new mongoose.Schema({
    email:{
        type:String,
        required:true,
    },
    otp:{
        type:String,
        required:true
    },
    password:{
        type:String,
        required:true
    }
});


export default mongoose.model("Otpmodel",otp);