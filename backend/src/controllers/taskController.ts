import type { CreateTaskType } from "../lib/zodschema.js";
import { createTaskSchema } from "../lib/zodschema.js";


async function createTask(req:Request,res:Response,next:Next){
  const validateData : CreateTaskType = createTaskSchema.parse(req.body);
    const {title,description,priority,duDate} = 