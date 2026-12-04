import { Hono } from "hono";
import { Database } from "bun:sqlite";
import { UsersModule } from "./users/users.module";

export class ApplicationModule {
  private readonly server: Hono; // CHANGED
  private readonly database: Database;
  private readonly users: UsersModule;

  constructor() {
    this.server = new Hono(); // CHANGED
    this.database = new Database("api.sqlite");
    this.users = new UsersModule(this.database);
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
