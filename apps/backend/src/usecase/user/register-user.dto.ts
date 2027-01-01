import type { User, UserRole } from "@/domain/user/user.entity";

export type RegisterUserInput = {
  name: string;
  email: string;
  password: string;
};

export type RegisterUserOutput = {
  user: { id: string; name: string; email: string; role: UserRole };
  token: string;
};

export function toOutput(user: User, token: string): RegisterUserOutput {
  return { user: { id: user.id, name: user.name, email: user.email, role: user.role }, token };
}
