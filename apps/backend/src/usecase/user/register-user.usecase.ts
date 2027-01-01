import { Email } from "@/domain/user/email.vo";
import { EmailAlreadyRegisteredError } from "@/domain/user/errors";
import type { PasswordHasherGateway } from "@/domain/user/password-hasher.gateway";
import { Password } from "@/domain/user/password.vo";
import type { SessionTokenGateway } from "@/domain/user/session-token.gateway";
import { User } from "@/domain/user/user.entity";
import type { UserRepository } from "@/domain/user/user.repository";
import { type RegisterUserInput, type RegisterUserOutput, toOutput } from "./register-user.dto";

export class RegisterUserUseCase {
  constructor(
    private readonly users: UserRepository,
    private readonly hasher: PasswordHasherGateway,
    private readonly tokens: SessionTokenGateway,
  ) {}

  async execute(input: RegisterUserInput): Promise<RegisterUserOutput> {
    const email = Email.create(input.email).value;
    const password = Password.create(input.password).value;
    if (await this.users.findByEmail(email)) throw new EmailAlreadyRegisteredError(email);

    const passwordHash = await this.hasher.hash(password);
    const user = User.create({ name: input.name, email, passwordHash });
    await this.users.save(user);

    const token = await this.tokens.issue({ id: user.id, role: user.role, name: user.name });
    return toOutput(user, token);
  }
}
