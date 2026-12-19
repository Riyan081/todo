import mongoose, { type InferSchemaType } from "mongoose";
import { maxLength } from "zod";
import { required } from "zod/mini";
import validate from "validator";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxLength: 40,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      validate(email: string) {
        if (!validate.isEmail(email)) {
          throw new Error("invalid email");
        }
      },
    },
    password: {
      type: String,
      required: true,
      minlength: 8,
      
      validate(password: string) {
        if (!validate.isStrongPassword(password)) {
          throw new Error("weak password update the password ");
        }
      },
    },
    phone: {
      type: String,
      trim: true,
      maxlength: 20,
      default: "",
    },
    bio: {
      type: String,
      trim: true,
      maxlength: 300,
      default: "",
    },
    avatarurl: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
  },
  {
    timestamps: true,
  },
);

export type IUser = InferSchemaType<typeof userSchema>;
export const User = mongoose.model("user",userSchema)
