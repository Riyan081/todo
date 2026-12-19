import { type NextFunction, type Request, type Response } from "express";
import { ZodError } from "zod";
import type { CreateTaskType, GetTaskQueryType, TaskStatsType, UpdateTaskType } from "../lib/zodschema.js";
import { createTaskSchema, getTaskQuerySchema, updateTaskSchema } from "../lib/zodschema.js";
import { Task } from "../models/Task.js";
import mongoose from "mongoose";

const PRIORITY_RANK = { high: 3, medium: 2, low: 1 };

export async function createTask(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const validateData: CreateTaskType = createTaskSchema.parse(req.body);
    const { title, description, priority, dueDate } = validateData;

    const task = await Task.create({
      title: title.trim(),
      description: description?.trim() ?? "",
      priority: priority || "medium",
      dueDate: dueDate ? new Date(dueDate) : null,
      user: user._id,
    });

    return res.status(201).json({
      success: true,
      data: task,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        success: false,
        error: error.issues[0]?.message ?? "Invalid input",
      });
    }
    return res.status(500).json({
      success: false,
      error: "Internal Server Error",
    });
  }
}

export async function getTaskById(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid Task Id",
      });
    }

    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }
    return res.status(200).json({
      success: true,
      data: task,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
}

export async function deleteTask(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid task Id",
      });
    }

    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Task deleted successfully",
      data: task,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
}

export async function toggleTask(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid task ID" });
    }

    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    task.completed = !task.completed;
    task.completedAt = task.completed ? new Date() : null;
    await task.save();

    return res.status(200).json({ task });
  } catch (err) {
    return next(err);
  }
}

export async function updateTask(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const validData: UpdateTaskType = updateTaskSchema.parse(req.body);

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid task ID" });
    }

    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const { title, description, priority, dueDate, completed } = validData;

    if (title !== undefined) task.title = title.trim();
    if (description !== undefined)
      task.description = description ? description.trim() : "";
    if (priority !== undefined) task.priority = priority;
    if (dueDate !== undefined) {
      task.dueDate = dueDate ? new Date(dueDate) : null;
    }
    if (completed !== undefined) {
      const nextCompleted = Boolean(completed);
      if (nextCompleted !== task.completed) {
        task.completed = nextCompleted;
        task.completedAt = nextCompleted ? new Date() : null;
      }
    }

    await task.save();
    return res.status(200).json({ task });
  } catch (err) {
    if (err instanceof ZodError) {
      return res
        .status(400)
        .json({ message: err.issues[0]?.message ?? "Invalid input" });
    }
    return next(err);
  }
}

export async function getTask(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const { status, priority, search, sort }: GetTaskQueryType =
      getTaskQuerySchema.parse(req.query);
    const now = new Date();

    const query: Record<string, unknown> = { user: req.user._id };

    switch (status) {
      case "pending":
        query.completed = false;
        break;
      case "completed":
        query.completed = true;
        break;
      case "overdue":
        query.completed = false;
        query.dueDate = { $lt: now };
        break;
      case "upcoming":
        query.completed = false;
        query.dueDate = { $gte: now };
        break;
      default:
        break;
    }

    if (priority) {
      query.priority = priority;
    }

    if (search) {
      const safe = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      query.$or = [
        { title: { $regex: safe, $options: "i" } },
        { description: { $regex: safe, $options: "i" } },
      ];
    }

    let sortOption: Record<string, 1 | -1> = { dueDate: 1, createdAt: -1 };
    switch (sort) {
      case "dueDate_desc":
      case "-dueDate":
        sortOption = { dueDate: -1, createdAt: -1 };
        break;
      case "newest":
        sortOption = { createdAt: -1 };
        break;
      case "oldest":
        sortOption = { createdAt: 1 };
        break;
      case "priority":
        sortOption = {};
        break;
      case "dueDate":
      default:
        sortOption = { dueDate: 1, createdAt: -1 };
        break;
    }

    let tasks = await Task.find(query)
      .sort(sortOption)
      .populate("user", "name email");

    if (sort === "priority") {
      tasks = tasks.sort((a, b) => {
        const rankA = a.priority ? PRIORITY_RANK[a.priority] ?? 0 : 0;
        const rankB = b.priority ? PRIORITY_RANK[b.priority] ?? 0 : 0;
        const diff = rankB - rankA;
        if (diff !== 0) return diff;
        if (a.dueDate && b.dueDate) return a.dueDate.getTime() - b.dueDate.getTime();
        if (a.dueDate) return -1;
        if (b.dueDate) return 1;
        return b.createdAt.getTime() - a.createdAt.getTime();
      });
    } else if (!sort || sort === "dueDate") {
      // Keep tasks with a dueDate ordered earliest-first, and push tasks without a dueDate after them
      tasks = tasks.sort((a, b) => {
        if (a.dueDate && b.dueDate) return a.dueDate.getTime() - b.dueDate.getTime();
        if (a.dueDate) return -1;
        if (b.dueDate) return 1;
        return b.createdAt.getTime() - a.createdAt.getTime();
      });
    }

    return res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        success: false,
        message: error.issues[0]?.message ?? "Invalid query parameters",
      });
    }
    return next(error);
  }
}

export async function getTaskStats(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const userId = req.user._id;
    const now = new Date();

    const [pending, completed, overdue, upcoming] = await Promise.all([
      Task.countDocuments({ user: userId, completed: false }),
      Task.countDocuments({ user: userId, completed: true }),
      Task.countDocuments({ user: userId, completed: false, dueDate: { $lt: now } }),
      Task.countDocuments({ user: userId, completed: false, dueDate: { $gte: now } }),
    ]);

    const stats: TaskStatsType = { pending, completed, overdue, upcoming };

    return res.status(200).json({
      stats,
    });
  } catch (err) {
    return next(err);
  }
}
