import { z } from "zod";
import type { Handler } from "@/infra/http/handler";
import type { HttpRequest, HttpResponse } from "@/infra/http/types";
import type { RegisterUserInput } from "@/usecase/user/register-user.dto";
import type { RegisterUserUseCase } from "@/usecase/user/register-user.usecase";

const schema = z.object({
  name: z.string(),
  email: z.string(),
  password: z.string(),
}) satisfies z.ZodType<RegisterUserInput>;

export class RegisterUserHandler implements Handler {
  constructor(private readonly registerUser: RegisterUserUseCase) {}

  async handle(req: HttpRequest): Promise<HttpResponse> {
    const output = await this.registerUser.execute(schema.parse(req.body));
    return { status: 201, body: output };
  }
}
