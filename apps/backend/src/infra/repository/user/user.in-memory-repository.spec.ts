import { describe, expect, it } from "vitest";
import { User } from "@/domain/user/user.entity";
import { UserInMemoryRepository } from "./user.in-memory-repository";

describe("UserInMemoryRepository", () => {
  it("saves, finds case-insensitively and deletes", async () => {
    const repository = new UserInMemoryRepository();
    const user = User.create({ name: "Nova", email: "nova@example.com", passwordHash: "hash" });

    await repository.save(user);

    expect((await repository.findByEmail("NOVA@example.com"))?.id).toBe(user.id);
    expect((await repository.findById(user.id))?.email).toBe("nova@example.com");
    await repository.delete(user.id);
    expect(await repository.findById(user.id)).toBeNull();
  });
});
