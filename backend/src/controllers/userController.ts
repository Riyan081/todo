import { type NextFunction, type Request, type Response } from "express";
import { ZodError } from "zod";
import type { ChangePasswordType, UpdateMeType } from "../lib/zodschema.js";
import { changepasswordSchema, updateMeSchema } from "../lib/zodschema.js";
import bcrypt from "bcrypt";

export function getMe(req: Request, res: Response) {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized",
    });
  }

  const { password: _password, ...user } = req.user.toObject();

  return res.status(200).json({
    success: true,
    user,
  });
}



export async function updateMe(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const validData: UpdateMeType = updateMeSchema.parse(req.body);
    const { name, phone, bio, avatarurl } = validData;

    if (name !== undefined) req.user.name = name.trim();
    if (phone !== undefined) req.user.phone = phone.trim();
    if (bio !== undefined) req.user.bio = bio.trim();
    if (avatarurl !== undefined) req.user.avatarurl = avatarurl.trim();

    await req.user.save();

    const { password: _password, ...user } = req.user.toObject();

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (err) {
    if (err instanceof ZodError) {
      return res.status(400).json({
        success: false,
        message: err.issues[0]?.message ?? "Invalid input",
      });
    }
    return next(err);
  }
}


export async function chnagePassword(req:Request,res:Response,next:NextFunction){
try{
    const validate : ChangePasswordType = changepasswordSchema.parse(req.body);
    const {currentPassword , newPassword} = validate;
    if(!req.user){
        return res.status(401).json({
            success: false,
            message: "Unauthorized",
        });
    }
    const isPasswordValid = await bcrypt.compare(currentPassword,req.user.password);
    if(!isPasswordValid){
        return res.status(401).json({
            success: false,
            message: "Unauthorized",
        });
    }
    const hashPassword = await bcrypt.hash(newPassword,10);
    req.user.password = hashPassword;
    await req.user.save();
    return res.status(200).json({
        success: true,
        message: "Password changed successfully",
    });

}catch(err){
    if (err instanceof ZodError) {
        return res.status(400).json({
            success: false,
            message: err.issues[0]?.message ?? "Invalid input",
        });
    }
    return res.status(500).json({
        message:"Unable to change password",
        success:false
    });
}
}