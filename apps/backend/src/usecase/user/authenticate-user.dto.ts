import type { User, UserRole } from "@/domain/user/user.entity";

export type AuthenticateUserInput = {
  email: string;
  password: string;
};

export type AuthenticateUserOutput = {
  user: { id: string; name: string; email: string; role: UserRole };
  token: string;
};

export function toOutput(user: User, token: string): AuthenticateUserOutput {
  return { user: { id: user.id, name: user.name, email: user.email, role: user.role }, token };
}
