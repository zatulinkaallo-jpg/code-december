import { Hono } from "hono";
import { Database } from "bun:sqlite";
import { UsersModule } from "./users/users.module";
import { ChatsModule } from "../chats/chats.module";

export class ApplicationModule {
  private readonly server: Hono; // CHANGED
  private readonly database: Database;
  private readonly users: UsersModule;
  private readonly chats: ChatsModule;

  constructor() {
    this.server = new Hono(); // CHANGED
    this.database = new Database("platform.sqlite");
    this.database.run("PRAGMA foreign_keys = ON")

    
    this.users = new UsersModule(this.database);
    this.chats = new ChatsModule(this.database);
  }

  public init(): ApplicationModule {
    const { usersRouter, authRouter, validate } = this.users.init();

    this.server.use('*', validate);

    this.server.route('/users', usersRouter);
    this.server.route('/auth', authRouter);

    return this;
  }
  // CHANGED
  public start(): Hono {
    return this.server;
  }
}
