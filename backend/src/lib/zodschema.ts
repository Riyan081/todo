import z from "zod";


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

export type CreateTaskType = z.infer<typeof createTaskSchema>;
export type UpdateTaskType = z.infer<typeof updateTaskSchema>;
export type GetTaskQueryType = z.infer<typeof getTaskQuerySchema>;


