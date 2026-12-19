import bcrypt from "bcrypt";
import mongoose from "mongoose";
import { connectDb } from "./config/db.js";
import { Task } from "./models/Task.js";
import { User } from "./models/User.js";

try {
  process.loadEnvFile();
} catch {
  // .env is optional when env vars are provided externally
}

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

async function seed() {
  await connectDb();

  let user = await User.findOne().sort({ createdAt: 1 });
  if (!user) {
    const passwordHash = await bcrypt.hash("Demo@1234", 10);
    user = await User.create({
      name: "Demo User",
      email: "demo@kairo.app",
      password: passwordHash,
      bio: "Testing Kairo task workspace.",
    });
    console.log("Created demo user: demo@kairo.app / Demo@1234");
  }

  const now = Date.now();

  const mockTasks = [
    {
      user: user._id,
      title: "Submit Q1 security audit checklist",
      description: "Verify cookie flags, Zod validation, and ownership checks across all routes.",
      priority: "high",
      dueDate: new Date(now - 2 * DAY_MS),
      completed: false,
    },
    {
      user: user._id,
      title: "Fix mobile sidebar spacing on small viewports",
      description: "Test drawer transition and focus ring contrast in Chrome DevTools.",
      priority: "medium",
      dueDate: new Date(now - 5 * HOUR_MS),
      completed: false,
    },
    {
      user: user._id,
      title: "Finalize API integration review",
      description: "Confirm login, logout, profile update, and password change flows.",
      priority: "high",
      dueDate: new Date(now + 4 * HOUR_MS),
      completed: false,
    },
    {
      user: user._id,
      title: "Prepare sprint planning notes",
      description: "Outline upcoming UI polish items and deployment checklist.",
      priority: "medium",
      dueDate: new Date(now + 1 * DAY_MS),
      completed: false,
    },
    {
      user: user._id,
      title: "Clean up archived project bookmarks",
      description: "",
      priority: "low",
      dueDate: new Date(now + 4 * DAY_MS),
      completed: false,
    },
    {
      user: user._id,
      title: "Read TypeScript 6 release highlights",
      description: "Check new strictness options and module resolution notes.",
      priority: "low",
      dueDate: null,
      completed: false,
    },
    {
      user: user._id,
      title: "Configure MongoDB Atlas cluster & env variables",
      description: "Set MONGO_URI in .env and verify connection health.",
      priority: "high",
      dueDate: new Date(now - 1 * DAY_MS),
      completed: true,
      completedAt: new Date(now - 12 * HOUR_MS),
    },
    {
      user: user._id,
      title: "Set up Kairo dark theme tokens",
      description: "Apply flat surface palette and typography scale.",
      priority: "medium",
      dueDate: new Date(now - 3 * DAY_MS),
      completed: true,
      completedAt: new Date(now - 2 * DAY_MS),
    },
  ];

  const inserted = await Task.insertMany(mockTasks);
  console.log(`Seeded ${inserted.length} tasks for ${user.email}`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
