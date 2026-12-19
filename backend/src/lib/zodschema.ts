import z from "zod";
import validate from "validator";


export const registerSchema = z.object({
    name:z
       .string({error: "name is required"})
       .trim()
       .min(1,'Name is required')
       .max(40, " name cannot exceed 40 characters"),

    email: z
       .string({error : "please provide valied emailaddress"})
       .trim()
       .email('please provide valid email'),
    
    password:z
       .string({error:"password is required"})
       .min(8,"Password much be atleast 8 characters")

});
type Reegisterschema = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z
    .string({ error: 'Please provide a valid email' })
    .trim()
    .email('Please provide a valid email'),
  password: z
    .string({ error: 'Password is required' })
    .min(1, 'Password is required'),
});

type Loginschema = z.infer<typeof loginSchema>;

export const dueDateField = z
  .string()
  .nullable()
  .optional();

export const baseTaskFields = {
  description: z
    .string({ error: 'Description must be text' })
    .max(1000, 'Description cannot exceed 1000 characters')
    .nullable()
    .optional(),
  priority: z
    .enum(['low', 'medium', 'high'], { error: 'Priority must be low, medium, or high' })
    .optional(),
  dueDate: dueDateField,
};

export const createTaskSchema = z.object({
  title: z
    .string({ error: 'Task title is required' })
    .trim()
    .min(1, 'Task title is required')
    .max(100, 'Title cannot exceed 100 characters'),
  ...baseTaskFields,
});

export const updateTaskSchema = z.object({
  title: z
    .string({ error: 'Task title must be text' })
    .trim()
    .min(1, 'Task title cannot be empty')
    .max(100, 'Title cannot exceed 100 characters')
    .optional(),
  completed: z.boolean({ error: 'Completed must be a boolean' }).optional(),
  ...baseTaskFields,


});

export const getTaskQuerySchema = z.object({
  status: z.enum(["pending", "completed", "overdue", "upcoming"]).optional(),
  priority: z.enum(["low", "medium", "high"]).optional(),
  search: z.string().trim().optional(),
  sort: z
    .enum(["dueDate", "dueDate_desc", "-dueDate", "newest", "oldest", "priority"])
    .optional(),
});

export const updateMeSchema = z.object({
  name: z
    .string({ error: "Name must be text" })
    .trim()
    .min(1, "Name cannot be empty")
    .max(40, "Name cannot exceed 40 characters")
    .optional(),
  phone: z
    .string({ error: "Phone must be text" })
    .trim()
    .max(20, "Phone cannot exceed 20 characters")
    .optional(),
  bio: z
    .string({ error: "Bio must be text" })
    .trim()
    .max(300, "Bio cannot exceed 300 characters")
    .optional(),
  avatarurl: z
    .string({ error: "Avatar URL must be text" })
    .trim()
    .max(500, "Avatar URL cannot exceed 500 characters")
    .optional(),
});

export const changepasswordSchema = z.object({
    currentPassword: z
     .string({error: "Password must be text"})
     .min(8,"Password much be atleast 8 characters"),

    newPassword: z
     .string({error: "Password must be text"})
     .min(8,"Password must be at least 8 characters")
     .refine((val) => validate.isStrongPassword(val), "Weak password")

})

export const taskStatsSchema = z.object({
  pending: z.number().int().nonnegative(),
  completed: z.number().int().nonnegative(),
  overdue: z.number().int().nonnegative(),
  upcoming: z.number().int().nonnegative(),
});

export type ChangePasswordType = z.infer<typeof changepasswordSchema>

export type CreateTaskType = z.infer<typeof createTaskSchema>;
export type UpdateTaskType = z.infer<typeof updateTaskSchema>;
export type GetTaskQueryType = z.infer<typeof getTaskQuerySchema>;
export type UpdateMeType = z.infer<typeof updateMeSchema>;
export type TaskStatsType = z.infer<typeof taskStatsSchema>;


