import { Context, Hono, type TypedResponse } from "hono";
import type { TasksRepository } from "./tasks.repository";
import type { ApplicationEnvironment, ApplicationResult, IDParamType } from "../application.types";
import type { TaskCreateType, TaskType } from "./tasks.types";

export class TasksController {
    constructor(
        private readonly repository: TasksRepository) {}
        public routes(): Hono {
            return new Hono();
    }
    public paginate(
        context: Context,
    ): TypedResponse<ApplicationResult<TaskType[]>> {
        const data = this.repository.paginate();
        return context.json({ success: true, data });
    }

    public findById(
        context: Context<
        ApplicationEnvironment,
        "/:id",
        { out: { param: IDParamType } }
        >,
    ): TypedResponse<ApplicationResult<TaskType>> {
        const { id } = context.req.valid("param");
        const task = this.repository.findById(id);

        if(!task) {
            return context.json({ success: false, error: "TASK NOT FOUND"}, 404);
        }
        return context.json({ success: true, data: task });
    }

    public create(
        context: Context<
        ApplicationEnvironment, 
        "/", 
        {out: {json: TaskCreateType} }
        >,
    ): TypedResponse<ApplicationResult<TaskType>> {
        const {title} = context.req.valid("json");
        const task = this.repository.create(title);
        if (!task) {
            return context.json({ success: false, error: "FAILED"}, 500);
        }
        return context.json({ success: true, data: task})
    }

    public update(context: Context): TypedResponse<ApplicationResult<TaskType>> {}

    public destroy(
        context: Context,
    ): TypedResponse<ApplicationResult<TaskType>> {}
}