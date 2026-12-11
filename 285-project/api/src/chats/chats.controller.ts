import { Context, Hono, type TypedResponse } from "hono";
import type { ChatsRepository  } from "./chats.repository";
import type { UsersRepository } from "../modules/users/users.repository";
import type { ApplicationEnvironment, ApplicationResult, IDParamType } from "../modules/application.types";
import type { ChatCreateType, ChatMessageCreateType, ChatMessageType, ChatType, ChatUpdateType, ChatWithMembersType } from "./chats.types";

export class ChatsController {
constructor(
    private readonly chats: ChatsRepository,
    private readonly users: UsersRepository,
) {}

public routes(): Hono {
    return new Hono();
    }

    public async findAll(
        c: Context<ApplicationEnvironment>
    ): Promise<TypedResponse<ApplicationResult<ChatWithMembersType[]>>> {
        return c.json({ 
            success: true, 
            data: this.chats.findAll(c.get("user").id),
        });
    }

    public async findOne(
        c: Context<ApplicationEnvironment, "/:id", { out: { param: IDParamType }}>,
    ): Promise<TypedResponse<ApplicationResult<ChatWithMembersType>>> {
    const { id } = c.req.valid("param");
        const chat = this.chats.findById(id, c.get("user").id);

        if (!chat) {
            return c.json({success: false, error: "Chat not found"});
        }
        return c.json({success: true, data: chat});
    }
    public async create(c: Context<ApplicationEnvironment, "/", { out: { json: ChatCreateType }}>
    ): Promise<TypedResponse<ApplicationResult<ChatType>>> {
        const { title, userId } = c.req.valid("json");

        if (!this.users.findById(userId)) {
            return c.json({ success: false, error: "Пользователь не найден "}, 404);
        }

        const chat = this.chats.create(title, userId, c.get("user").id);
        if (!chat) {
            return c.json({ success: false, error: "Ошибка создания чата "}, 500);
        }

        return c.json({ success: true, data: chat });
    }

    public async update(
        c: Context<
            ApplicationEnvironment, 
            "/:id", 
            {out: {param: IDParamType; json: ChatUpdateType } }
        >,
    ): Promise<TypedResponse<ApplicationResult<ChatType>>> {
        const {id} = c.req.valid("param");
        const {title} = c.req.valid("json");

        if(!this.chats.findById(id, c.get("user").id)) {
            return c.json({ success: false, error: "Чат не найден"}, 404);
        }

        const chat = this.chats.update(id, title);

        if(!chat) {
            return c.json({ success: false, error: "Ошибка обнавления чата"}, 500);

        }
        return c.json({success: true, data: chat});
    }

    public async getMessages(
        c: Context<
            ApplicationEnvironment, 
            "/id/messages", 
            {out: {param: IDParamType} }
        >,
    ): Promise<TypedResponse<ApplicationResult<ChatMessageType[]>>> {
        const { id } = c.req.valid("param");

        if(!this.chats.findById(id, c.get("user").id)) {
            return c.json({ success: false, error: "Чат не найден"}, 404);
        }

        return c.json({ success: true, data: this.chats.getMessages(id) });
    }

    public async createMessage(
        c: Context<
            ApplicationEnvironment, 
            "/:id/messages", 
            {out: {param: IDParamType; json: ChatMessageCreateType }}
        >,
    ): Promise<TypedResponse<ApplicationResult<ChatMessageType>>> {
        const { id } = c.req.valid("param");
        const { content } = c.req.valid("json");
        const userId = c.get("user").id;

        if(!this.chats.findById(id, c.get("user").id)) {
            return c.json({ success: false, error: "Чат не найден"}, 404);
        }
        const message = this.chats.createMessage(userId, id, content);

        return c.json({ success: true, data: message });
    }
}