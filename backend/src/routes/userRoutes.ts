import { Router } from "express";
import {
  chnagePassword,
  getMe,
  updateMe,
} from "../controllers/userController.js";
import userAuth from "../middlewares/auth.js";

const router = Router();

router.use(userAuth);

router.get("/me", getMe);
router.patch("/me", updateMe);
router.patch("/change-password", chnagePassword);

export default router;
