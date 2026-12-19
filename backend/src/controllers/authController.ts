import { type NextFunction, type Request, type Response } from "express";
import { User } from "../models/User.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import validate from "validator";
import { loginSchema, registerSchema } from "../lib/zodschema.js";

export async function register(req: Request, res: Response, next: NextFunction) {
    try {
        const parsed = registerSchema.safeParse(req.body ?? {});
        if (!parsed.success) {
            return res.status(400).json({
                success: false,
                error: parsed.error.issues[0]?.message ?? "Invalid input",
            });
        }

        const { name, email, password } = parsed.data;

        if (!validate.isStrongPassword(password)) {
            return res.status(400).json({
                success: false,
                error: "Weak password",
            });
        }

        const normalisedemail = email.toLowerCase().trim();

        const existingUser = await User.findOne({
            email: normalisedemail,
        });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                error: "User already exists",
            });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const user = await User.create({
            name: name.trim(),
            email: normalisedemail,
            password: passwordHash,
        });

        const secret = process.env.JWT_SECRET_KEY;
        if (!secret) {
            throw new Error("JWT_SECRET_KEY is not defined");
        }

        const token = jwt.sign({ userId: user._id }, secret, { expiresIn: "8d" });
        res.cookie("token", token, {
            httpOnly: true,
            expires: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000),
        });

        const { password: _password, ...userData } = user.toObject();

        res.json({
            message:"User creted Successfully",
            data:userData
        })

    }catch(error){
        res.status(500).json({
            error:"Internal Server Error",
            message:"Unable to crete user",
            success:false
        })

    }
}

export async function login(req: Request, res: Response, next: NextFunction) {
    try {
        const parsed = loginSchema.safeParse(req.body ?? {});
        if (!parsed.success) {
            return res.status(400).json({
                success: false,
                error: parsed.error.issues[0]?.message ?? "Invalid input",
            });
        }

        const { email, password } = parsed.data;

        const normalisedemail = email.toLowerCase().trim();

        const user = await User.findOne({
            email: normalisedemail,
        }).select("+password");

        if (!user || !user.password) {
            return res.status(401).json({
                message: "Invalid email or password",
            });
        }

        const passwordhash = user.password;
        const isPasswordValid = await bcrypt.compare(password, passwordhash);
        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Invalid Email or Password",
            });
        }

        const secret = process.env.JWT_SECRET_KEY;
        if (!secret) {
            throw new Error("JWT_SECRET_KEY is not defined");
        }

        const token = jwt.sign({ userId: user._id }, secret, { expiresIn: "8d" });
        res.cookie("token", token, {
            httpOnly: true,
            expires: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000),
        });

        const { password: _password, ...userData } = user.toObject();

        res.json({
            message:"User logged in Successfully",
            data:userData
        })


    }catch(error){
        const message = error instanceof Error ? error.message : "Unknown error";
        res.status(400).send("Error " + message);
    }
}

export function logout(req: Request, res: Response, next: NextFunction) {
    try {
        res.cookie("token", null, { httpOnly: true, expires: new Date(Date.now()) });
        res.send("Logout Success");
    } catch (error) {
        res.status(500).send("Error while logging out");
    }
}
