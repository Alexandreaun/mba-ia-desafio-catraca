import { InvalidCredentialsError } from "@/domain/user/errors";
import type { PasswordHasherGateway } from "@/domain/user/password-hasher.gateway";
import type { SessionTokenGateway } from "@/domain/user/session-token.gateway";
import type { User } from "@/domain/user/user.entity";
import type { UserRepository } from "@/domain/user/user.repository";
import { type AuthenticateUserInput, type AuthenticateUserOutput, toOutput } from "./authenticate-user.dto";

export class AuthenticateUserUseCase {
  constructor(
    private readonly users: UserRepository,
    private readonly hasher: PasswordHasherGateway,
    private readonly tokens: SessionTokenGateway,
  ) {}

  async execute(input: AuthenticateUserInput): Promise<AuthenticateUserOutput> {
    const user = await this.users.findByEmail(input.email.trim().toLowerCase());
    // Same error for unknown email and wrong password, so callers cannot probe accounts.
    if (!user || !(await this.passwordMatches(input.password, user))) throw new InvalidCredentialsError();

    const token = await this.tokens.issue({ id: user.id, role: user.role, name: user.name });
    return toOutput(user, token);
  }

  private passwordMatches(password: string, user: User): Promise<boolean> {
    return this.hasher.compare(password, user.passwordHash);
  }
}
