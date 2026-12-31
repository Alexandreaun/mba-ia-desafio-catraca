import { beforeEach, describe, expect, it } from "vitest";
import { InvalidCredentialsError } from "@/domain/user/errors";
import { User } from "@/domain/user/user.entity";
import { UserInMemoryRepository } from "@/infra/repository/user/user.in-memory-repository";
import { FakePasswordHasher } from "../../../tests/_shared/fakes/fake-password-hasher";
import { FakeSessionTokens } from "../../../tests/_shared/fakes/fake-session-tokens";
import { AuthenticateUserUseCase } from "./authenticate-user.usecase";

describe("AuthenticateUserUseCase", () => {
  let useCase: AuthenticateUserUseCase;

  beforeEach(async () => {
    const users = new UserInMemoryRepository();
    await users.save(restore("p1", "carla@catraca.dev", "PARTICIPANT"));
    await users.save(restore("o1", "ana@catraca.dev", "ORGANIZER"));
    useCase = new AuthenticateUserUseCase(users, new FakePasswordHasher(), new FakeSessionTokens());
  });

  it("authenticates participant and organizer", async () => {
    const participant = await useCase.execute({ email: "carla@catraca.dev", password: "catraca123" });
    const organizer = await useCase.execute({ email: "ANA@catraca.dev", password: "catraca123" });

    expect(participant.user.role).toBe("PARTICIPANT");
    expect(organizer.user.role).toBe("ORGANIZER");
    expect(organizer.token).toBe("token:o1");
  });

  it("uses the same error for wrong password and unknown email", async () => {
    await expect(useCase.execute({ email: "carla@catraca.dev", password: "senha-errada" })).rejects.toBeInstanceOf(InvalidCredentialsError);
    await expect(useCase.execute({ email: "ninguem@catraca.dev", password: "catraca123" })).rejects.toBeInstanceOf(InvalidCredentialsError);
  });
});

function restore(id: string, email: string, role: "PARTICIPANT" | "ORGANIZER"): User {
  return User.restore({ id, name: id, email, passwordHash: "hashed:catraca123", role, createdAt: new Date() });
}
