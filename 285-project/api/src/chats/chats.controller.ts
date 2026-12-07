import { Hono } from "hono";
import type { ChatsRepository  } from "./chats.repository";

export class ChatsController {
constructor(private readonly repository: ChatsRepository) {}

public routes(): Hono {
    return new Hono();
    }
}