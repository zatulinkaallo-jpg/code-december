import { Context, Hono, type Next, type TypedResponse } from "hono";
import type { UsersRepository } from "./users.repository";
import type {
  ApplicationEnvironment,
  ApplicationResult,
} from "../application.types";
import {
  userAuthSchema,
  userRegisterSchema,
  type UserAuthType,
  type UserRegisterType,
  type UserTokenType,
  type UserType,
} from "./users.types";
import { ApplicationValidator } from "../application.validator";
import { env } from "hono/adapter";
import { createJWT } from "../../utils/jwt";
import { success } from "zod";
import { verify } from "hono/jwt";
import { fa } from "zod/locales";

export class AuthController {
  constructor(private readonly repository: UsersRepository) { }

  public routes(): Hono {
    return new Hono()
      .post(
        "/register",
        ApplicationValidator.validate("json", userRegisterSchema),
        this.register.bind(this),
      )
      .post(
        "/auth",
        ApplicationValidator.validate("json", userAuthSchema),
        this.auth.bind(this),
      )
      .get("/me", this.me.bind(this));
  }

  public async register(
    c: Context<
      ApplicationEnvironment,
      "/register",
      {
        out: {
          json: UserRegisterType;
        };
      }
    >,
  ): Promise<TypedResponse<ApplicationResult<UserTokenType>>> {
    const { JWT_SECRET } = env<ApplicationEnvironment['Bindings']>(c);
    const { title, email, password } = c.req.valid("json");
    const hash = await Bun.password.hash(password);

    if (this.repository.findByEmail(email)) {
      return c.json({ success: false, error: "Аккаунт уже существует" }, 409);
    }

    const user = this.repository.create(title, email, hash);
    const token = await createJWT(JWT_SECRET, String(user?.id));
    return c.json({ success: true, data: { token } });

  }

  public async auth(
    c: Context<
      ApplicationEnvironment,
      "/auth",
      {
        out: {
          json: UserAuthType;
        };
      }
    >,
  ): Promise<TypedResponse<ApplicationResult<UserTokenType>>> {
    const { JWT_SECRET } = env<ApplicationEnvironment["Bindings"]>(c);
    const { email, password } = c.req.valid("json");
    const user = this.repository.findByEmail(email);
    if (!user || !(await Bun.password.verify(password, user.password))) {
      return c.json({ success: false, error: "Неуспешная авторизация" }, 401);
    }
    const token = await createJWT(JWT_SECRET, String(user?.id));
    return c.json({ success: true, data: { token } });
  }

  public async me(
    c: Context<ApplicationEnvironment>,
  ): Promise<TypedResponse<ApplicationResult<UserType>>> {
    return c.json({ success: true, data: c.get("user") });
  }

  public async validate(c: Context<ApplicationEnvironment>, next: Next) {
    const path = c.req.path;
    const header = (c.req.header("Authorization") ?? "").split(" ");

    if (path.startsWith("/auth/register") || path.startsWith("/auth/auth")) {
      await next();
      return;
    }
    if (header.length !== 2 || header[0] != "Bearer") {
      return c.json({ success: false, error: "Неуспешная авторизация"}, 401);
    }

    const {JWT_SECRET} = env<ApplicationEnvironment['Bindings']>(c);
    let userId: number;


  try {
    const payload = await verify(header[1] ?? "", JWT_SECRET, "HS256");
    userId = Number(payload.sub);
  } catch {
    return c.json({ success: false, error: "Неуспешная авторизация"}, 401);
  }
  const user = this.repository.findById(userId);

  if (!user) {
    return c.json({ success: false, error: "Неуспешная авторизация"}, 401);
  }

  c.set("user", user);
  await next()
  }
}
