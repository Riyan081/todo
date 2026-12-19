import mongoose, { type InferSchemaType } from "mongoose";
import { maxLength } from "zod"

const taskSchema = new mongoose.Schema({
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true,
        index:true,
    },
    title:{
        type:String,
        required:true,
        trim:true,
        maxLength:200

    },
    description:{
        type:String,
        trim:true,
        maxlength:1000,
        default:""

    },
    priority:{
        type:String,
        enum:{
            values:['low','medium','high'],
            message:"Priority must be low high or medium"
        }

    },

    dueDate:{
        type:Date,
        default:null
    },
    completed:{
        type:Boolean,
        default:false
    },
    completedAt:{
        type:Date,
        default:null
    }


},{
    timestamps:true,
})

taskSchema.index({user:1,dueDate:1});
taskSchema.index({user:1,completedAt:-1})

export type ITask = InferSchemaType<typeof taskSchema>;
export const Task = mongoose.model("Task",taskSchema);