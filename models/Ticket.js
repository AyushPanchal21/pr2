import mongoose from "mongoose";

const Ticketmodel = new mongoose.Schema({
    userId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Usermodel",
        required: true
    },
    title:{
        type: String,
        required: true
    },
    description:{
        type: String,
        required: true
    },
    status:{
        type: String,
        enum: ["open","in-progress","resolved","closed"],
        default: "open"
    },
    priority:{
        type: String,
        enum: ["low","medium","high"],
        default: "low"
    },
    assignedTo:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Usermodel",
    }
}, { timestamps: true })

export default mongoose.model("Ticket", Ticketmodel)