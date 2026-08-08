import mongoose from "mongoose";

const userlogin= new mongoose.Schema({
    Email:{
        type:String,
        required:true,
    },
    Password:{
        type:String,
        required:true
    }
});


export default mongoose.model("Userlogin",userlogin);