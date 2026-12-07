import { Database } from "bun:sqlite"
import { isJSDocTypeExpressionOrJSDocTypeLiteral } from "typescript/unstable/ast"
import { chatWithMembersRowSchema, type ChatMessageType, type ChatType } from "./chats.types";
import { number } from "zod";

export class ChatsRepository {
    constructor(private readonly database: Database) {}

    public init(): void {
        this.database.run(`
            CREATE TABLE IF NOT EXISTS chats (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                firstMemberId INTEGER NOT NULL,
                secondMemberId INTEGER NOT NULL,
                FOREIGN KEY (firstMemberId) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (secondMemberId) REFERENCES users(id) ON DELETE CASCADE
            );
        `);

        this.database.run(`
            CREATE TABLE IF NOT EXISTS chat_messeges (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                chatId INTEGER NOT NULL,
                authorId INTEGER NOT NULL,
                FOREIGN KEY (chatId) REFERENCES chats(id) ON DELETE CASCADE,
                FOREIGN KEY (authorMemberId) REFERENCES users(id) ON DELETE CASCADE
            );
        
    `);
    }

    public findAll(userId: number): ChatType[] {
        return this.database
        .query<ChatWithMembersRowSchema, [number, number]> (
            `${chatWithMembersQuery} WHERE ChatsRepository.firstMemberId = ? OR chats.secondMemberId = ?`
        )
    }

    public finaAll(): ChatType[] {}
    public findById(id: number): ChatType | null {}
    public create(
        title: string,
        firstMemberId: number,
        secondMemberId: number,
    ): ChatType | null {}


    public getMessage(
        chatId: number
    ): ChatMessageType[] {

    }
    

    public createMessage(
        authorId: number,
        chatId: number,
        content: string
    ): ChatMessageType {

    }
    public update(id: number, title: string): ChatType | null {}
    public destroy(id: number): ChatType | null {}
}