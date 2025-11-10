# AuthBasic - Simple Auth Plugin for Elysia

**AuthBasic** is a lightweight authentication plugin for [Elysia](https://elysiajs.com/) that allows you to quickly implement **registration** and **login** routes with customizable user data, dynamic validation, and multilingual support (English & Arabic).

This plugin saves you time by providing a ready-to-use authentication system that works with any database or storage method you choose.

---

## Features

- ✅ Easy to integrate with Elysia
- ✅ Supports custom user fields (`username`, `age`, `phone`, etc.)
- ✅ Fully type-safe with TypeScript
- ✅ Validation built-in using Elysia `t` schema
- ✅ Multilingual messages (`en` and `ar`)
- ✅ Flexible login field (email by default, but you can choose any field)
- ✅ Returns JWT token upon successful login

---

## Installation

```bash
bun add elysia-auth-basic
```

## Example

```tsx
import { Elysia, t } from "elysia";
import { AuthBasic } from "./auth"; // path to your plugin

const UserSchema = t.Object({
  username: t.String(),
  age: t.Number(),
  phone: t.String({ minLength: 10 }),
});

const app = new Elysia()
  .use(
    AuthBasic({
      jwtSecret: "MY_SECRET_KEY",
      lang: "en", // or "ar" for Arabic messages
      userSchema: UserSchema,
      loginField: "username", // default is "email"

      onRegister: async (data) => {
        // Data contains all fields + hashed password
        console.log("Register Data:", data.username, data.age, data.phone);
        return { id: 1, ...data }; // You can save this to your DB
      },

      onLogin: async ({ username, password }) => {
        console.log("Login Data:", username, password);
        // Retrieve user from DB by username or email
        return { id: 1, username, password: "12345678" /* from DB */ };
      },
    })
  )
  .listen(3000);

console.log("✅ Running on http://localhost:3000");
```

## register

```bash
curl -X POST http://localhost:3000/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "mohamed@gmail.com",
    "password": "12345678",
    "username": "MohamedDev",
    "age": 24,
    "phone": "01012345678"
  }'
```

## login
```bash
curl -X POST http://localhost:3000/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "MohamedDev",
    "password": "12345678"
  }'
```
