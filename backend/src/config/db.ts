import mongoose from "mongoose";


export const connectDb = async () =>{
  try{
      await mongoose.connect("mongodb+srv://Ren:Riyan%409822@namastenode.xcitv.mongodb.net/Todo");

  }catch(error){
   console.error("Error connnecting to the database",error);
  }
}