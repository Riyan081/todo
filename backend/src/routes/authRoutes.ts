import express from "express";
import { register,logout,login } from "../controllers/authController.js";
import userAuth from "../middlewares/auth.js";
const router = express.Router();

router.post("/register",register)

router.post("/login",login)

router.post("/logout",userAuth,logout)



export default router;