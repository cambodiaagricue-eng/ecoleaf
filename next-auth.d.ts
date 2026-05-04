import "next-auth";

declare module "next-auth" {
  interface Session {
    user?: {
      id?: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      telegramNumber?: string;
    };
  }

  interface User {
    telegramNumber?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    telegramNumber?: string;
  }
}
