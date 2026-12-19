import { Router } from "express";
import {
  createTask,
  deleteTask,
  getTask,
  getTaskById,
  getTaskStats,
  toggleTask,
  updateTask,
} from "../controllers/taskController.js";
import userAuth from "../middlewares/auth.js";

const router = Router();

router.use(userAuth);

router.get("/stats", getTaskStats);
router.get("/", getTask);
router.post("/", createTask);
router.get("/:id", getTaskById);
router.patch("/:id", updateTask);
router.patch("/:id/toggle", toggleTask);
router.delete("/:id", deleteTask);

export default router;
