import { is, it, th } from "zod/locales";
import type { TaskType } from "./tasks.types";

export class TasksRepository {
        private readonly tasks: TaskType[] = [];

        public paginate(search?: string): TaskType[] {
            if (!!search && search.length > 3) {
                return [
                    ...this.tasks.filter((task) =>
                    task.content.toLowerCase().includes(search.toLowerCase()),
                ),
            ];
        }
        return [...this.tasks];
    }
        

        public findById(id: number): TaskType | undefined {
            const task = this.tasks.find(task => task.id === id);

            if (!task) {
                return undefined;
            }
            return task;
        }

        public create(content: string): TaskType {
            const task: TaskType = {
                id: this.nextId(), 
                content,
                isCompleted: false,
            };
            this.tasks.push(task);
            return task;
        }

        public update(
            id: number,
            content?: string,
            isCompleted?: boolean,
        ): TaskType | undefined {
            const task = this.findById(id);
            if (!task) {
                return undefined;
            }
            if (content !== undefined) {
                task.content = content;
            }
            if (isCompleted !== undefined) {
                task.isComleted = isCompleted;
            }

            return task;
        }
        public destroy(id: number): TaskType | undefined {
            const index = this.tasks.findIndex(task => task.id === id);

            if (index === -1) {
                return undefined;
            }
            return this.tasks.splice(index, 1)[0];
        }
        private nextId(): number {
            return Math.max(...this.tasks.map((item) => item.id), 0) + 1;
        }
}