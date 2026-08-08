import mongoose from "mongoose";


const forgotpassword= new mongoose.Schema({
    otp:{
        type:String,
        required:true,
    },
    email:{
        type:String,
        required:true,
    },

});


export default mongoose.model("Forgotpassword",forgotpassword);