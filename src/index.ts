import { Elysia, t, Static, TSchema } from "elysia";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { TextValidation } from "./text-vaidation";

interface AuthOptions<UserSchema extends TSchema> {
  jwtSecret: string;
  loginField?: keyof (Static<UserSchema> & { email: string }); // ← يضمن وجود email
  userSchema?: UserSchema;
  lang?: "ar" | "en";
  onRegister: (
    data: Static<UserSchema> & { email: string; password: string }
  ) => Promise<any>;
  onLogin: (
    data: Partial<Static<UserSchema>> & { email?: string; password: string }
  ) => Promise<any>;
}

function mergeSchemas(base: TSchema, extra: TSchema) {
  return t.Object({
    ...(base.properties || {}),
    ...(extra.properties || {}),
  });
}

export const AuthBasic = <UserSchema extends TSchema>(
  options: AuthOptions<UserSchema>
) => {
  const {
    jwtSecret,
    userSchema,
    lang = "en",
    onRegister,
    onLogin,
    loginField = "email" as keyof (Static<UserSchema> & { email: string }),
  } = options;
  const textValidation = TextValidation(lang);
  
  const baseSchema = t.Object({
    email: t.String(),
    password: t.String({
      minLength: 6,
      error: textValidation.password,
    }),
  });

  const registerSchema = userSchema
    ? mergeSchemas(baseSchema, userSchema)
    : baseSchema;

  return (app: Elysia) =>
    app
      .post(
        "/register",
        async ({ body, set }) => {
          const { password, ...rest } = body as Record<string, any>;
          const hashed = await bcrypt.hash(password, 10);

          const user = await onRegister({
            ...rest,
            password: hashed,
          } as Static<UserSchema> & { email: string; password: string });

          if (!user) {
            set.status = 400;
            return { message:  textValidation.registerError };
          }

          return { message: textValidation.registerSuccess, user };
        },
        { body: registerSchema }
      )
      .post(
        "/login",
        async ({ body, set }) => {
          const { password, ...rest } = body as Record<string, any>;
          const identifier = rest[loginField as string];

          if (!identifier) {
            set.status = 400;
            return { message: textValidation.fieldError(loginField as string) };
          }

          const user = await onLogin({
            ...rest,
            password: await bcrypt.hash(password, 10),
          });

          if (!user) {
            set.status = 401;
            return { message: textValidation.noCorrectData };
          }

          const isMatch = await bcrypt.compare(password, user.password);
          if (!isMatch) {
            set.status = 401;
            return { message: textValidation.incorrectPassword };
          }

          const token = jwt.sign(
            { id: user.id, [loginField]: identifier },
            jwtSecret,
            { expiresIn: "1h" }
          );

          return {
            message: textValidation.loginSuccess,
            token,
            user,
          };
        },
        {
          body: t.Object({
            ...(loginField === "email"
              ? { email: t.String({ format: "email" }) }
              : { [loginField]: t.String() }),
            password: t.String({ minLength: 6 }),
          }),
        }
      );
};
