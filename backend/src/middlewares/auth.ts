import { type NextFunction, type Request, type Response } from "express";
import { type HydratedDocument } from "mongoose";
import { type IUser, User } from "../models/User.js";
import jwt from "jsonwebtoken";

declare global {
    namespace Express {
        interface Request {
            user?: HydratedDocument<IUser>;
        }
    }
}

const userAuth = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { token } = req.cookies ?? {};
        if (!token) {
            return res.status(401).send("Unauthorised access, please login first");
        }

        const secret = process.env.JWT_SECRET_KEY;
        if (!secret) {
            throw new Error("JWT_SECRET_KEY is not defined");
        }

        const decodeObj = jwt.verify(token, secret);
        if (typeof decodeObj === "string" || !decodeObj.userId) {
            return res.status(401).send("Invalid token");
        }

        const user = await User.findById(decodeObj.userId);

        if (!user) {
            throw new Error("the user dont exist");
        }

        req.user = user;
        next();
    } catch (err) {
        const message = err instanceof Error ? err.message : "Unknown error";
        res.status(401).send("Error: " + message);
    }
};

export default userAuth;
