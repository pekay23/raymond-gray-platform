import { DefaultSession } from "next-auth";
import { Role } from "@/generated/prisma/client";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: Role;
      status: string;
      emailVerified: Date | null;
      staffDepartment: string | null;
    } & DefaultSession["user"];
  }

  interface User {
    role: Role;
    status: string;
    emailVerified: Date | null;
    staffDepartment: string | null;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role: Role;
    status: string;
    emailVerified: Date | null;
    staffDepartment: string | null;
  }
}
