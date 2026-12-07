import { ChatsController } from "./chats.controller";
import { ChatsRepository } from "./chats.repository";
import { Database } from "bun:sqlite"

export class ChatsModule {
    private readonly repository: ChatsRepository;
    private readonly controller: ChatsController;

    constructor(database: Database) {
        this.repository = new ChatsRepository(database);
        this.controller = new ChatsController(this.repository);
    }

    public init () {
        this.repository.init();

        return this.controller.routes();
    }
}