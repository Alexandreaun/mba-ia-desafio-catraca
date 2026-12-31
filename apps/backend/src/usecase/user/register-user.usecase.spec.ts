import { beforeEach, describe, expect, it } from "vitest";
import { EmailAlreadyRegisteredError, InvalidPasswordError } from "@/domain/user/errors";
import { UserInMemoryRepository } from "@/infra/repository/user/user.in-memory-repository";
import { FakePasswordHasher } from "../../../tests/_shared/fakes/fake-password-hasher";
import { FakeSessionTokens } from "../../../tests/_shared/fakes/fake-session-tokens";
import { RegisterUserUseCase } from "./register-user.usecase";

const input = { name: "Nova Conta", email: "Nova.Conta@example.com", password: "senha1234" };

describe("RegisterUserUseCase", () => {
  let users: UserInMemoryRepository;
  let useCase: RegisterUserUseCase;

  beforeEach(() => {
    users = new UserInMemoryRepository();
    useCase = new RegisterUserUseCase(users, new FakePasswordHasher(), new FakeSessionTokens());
  });

  it("registers participant with hashed password", async () => {
    const output = await useCase.execute(input);

    const saved = await users.findByEmail("nova.conta@example.com");
    expect(output.user).toEqual({ id: saved?.id, name: "Nova Conta", email: "nova.conta@example.com", role: "PARTICIPANT" });
    expect(output.token).toBe(`token:${saved?.id}`);
    expect(saved?.passwordHash).not.toBe("senha1234");
  });

  it("rejects duplicated email", async () => {
    await useCase.execute(input);

    await expect(useCase.execute({ ...input, name: "Outra" })).rejects.toBeInstanceOf(EmailAlreadyRegisteredError);
  });

  it("rejects short password before persisting", async () => {
    await expect(useCase.execute({ ...input, password: "1234567" })).rejects.toBeInstanceOf(InvalidPasswordError);
    expect(await users.findByEmail(input.email)).toBeNull();
  });
});
