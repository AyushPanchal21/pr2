import mongoose from "mongoose";

const Usermodel = new mongoose.Schema({
    Email:{
        type:String,
        required:true
    },
    Password: {
      type: String,
      required: true,
    },
    role:{
        type:String,
        enum:["user","admin"],
        default:"user"
    }
})


export default mongoose.model("Usermodel",Usermodel)
