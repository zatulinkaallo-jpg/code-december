import { Database } from "bun:sqlite";
import {
  chatMessageSchema,
  chatSchema,
  chatWithMembersRowSchema,
  type ChatMessageType,
  type ChatType,
  type ChatWithMembersRowType,
  type ChatWithMembersType,
} from "./chats.types";
import { chatWithMembersQuery } from "./chars.constants";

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
        CREATE TABLE IF NOT EXISTS chat_messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,

            content TEXT NOT NULL,

            chatId INTEGER NOT NULL,
            authorId INTEGER NOT NULL,

            FOREIGN KEY (chatId) REFERENCES chats(id) ON DELETE CASCADE,
            FOREIGN KEY (authorId) REFERENCES users(id) ON DELETE CASCADE
        );
    `);
  }

  public findAll(userId: number): ChatWithMembersType[] {
    const rows = this.database
    .query<ChatWithMembersRowType, [number, number]>(
        `${chatWithMembersQuery} WHERE chats.firstMemberId = ? OR chats.secondMemberId = ?`
    )
    .all(userId, userId);

    return chatWithMembersRowSchema.array().parse(rows);
  }

  public findById(id: number, userId: number): ChatWithMembersType | null {
    const row = this.database
      .query<ChatWithMembersRowType, [number, number, number]>(
        `${chatWithMembersQuery}
         WHERE chats.id = ? AND (chats.firstMemberId = ? OR chats.secondMemberId = ?)`,
      )
      .get(id, userId, userId);

    return chatWithMembersRowSchema.nullable().parse(row);
  }

  public create(
    title: string,
    firstMemberId: number,
    secondMemberId: number,
  ): ChatType | null {
    const row = this.database
      .query<ChatType, [string, number, number]>(
        `INSERT INTO chats (title, firstMemberId, secondMemberId)
         VALUES (?, ?, ?) RETURNING *`,
      )
      .get(title, firstMemberId, secondMemberId);

    return chatSchema.nullable().parse(row);
  }

  public getMessages(
    chatId: number,
  ): ChatMessageType[] {
    const rows = this.database
      .query<ChatMessageType, [number]>(
        "SELECT id, content, authorId FROM chat_messages WHERE chatId = ? ORDER BY id ASC",
      )
      .all(chatId);

    return chatMessageSchema.array().parse(rows);
  }

  public createMessage(
    authorId: number,
    chatId: number,
    content: string
  ): ChatMessageType {
    const row = this.database
      .query<ChatMessageType, [number, number, string]>(
        `INSERT INTO chat_messages (authorId, chatId, content)
         VALUES (?, ?, ?) RETURNING id, content, authorId`,
      )
      .get(authorId, chatId, content);

    return chatMessageSchema.parse(row);
  }

  public update(id: number, title: string): ChatType | null {
    const row = this.database
      .query<ChatType, [string, number]>(
        "UPDATE chats SET title = ? WHERE id = ? RETURNING *",
      )
      .get(title, id);

    return chatSchema.nullable().parse(row);
  }

  public destroy(id: number): ChatType | null {
    const row = this.database
      .query<ChatType, [number]>("DELETE FROM chats WHERE id = ? RETURNING *")
      .get(id);

    return chatSchema.nullable().parse(row);
  }
}