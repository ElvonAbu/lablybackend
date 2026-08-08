import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();
const db_url=process.env.databaseurl;

const signupschema=new mongoose.Schema({
    password:{
        type:String,
        required:true
    },
    email:{
        type:String,
        required:true
    },
    // Role:{
    //     type:String,
    //     default:"Scientist"
    // }
    
});

const signupwithgoogleschema=new mongoose.Schema({
    _id:{
        type:Number,
        required:true
    },
    firstname:{
        type:String,
        required:true
    },
    lastname:{
        type:String,
        required:true
    },
    email:{
        type:String,
        required:true
    }
});
export const googlesignup= mongoose.model("GoogleSignup",signupwithgoogleschema);

export default mongoose.model("Users",signupschema);

