import mongoose from "mongoose";
const connectdb = async()=>{
    try{
        console.log("attempting")
        await mongoose.connect('mongodb://127.0.0.1:27017/pr2')
        console.log("connected")
    }catch(err){
        console.log(err);     
    }
}



export default connectdb;