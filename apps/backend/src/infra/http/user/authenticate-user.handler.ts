import { z } from "zod";
import type { Handler } from "@/infra/http/handler";
import type { HttpRequest, HttpResponse } from "@/infra/http/types";
import type { AuthenticateUserInput } from "@/usecase/user/authenticate-user.dto";
import type { AuthenticateUserUseCase } from "@/usecase/user/authenticate-user.usecase";

const schema = z.object({
  email: z.string().min(1),
  password: z.string().min(1),
}) satisfies z.ZodType<AuthenticateUserInput>;

export class AuthenticateUserHandler implements Handler {
  constructor(private readonly authenticateUser: AuthenticateUserUseCase) {}

  async handle(req: HttpRequest): Promise<HttpResponse> {
    const output = await this.authenticateUser.execute(schema.parse(req.body));
    return { status: 200, body: output };
  }
}
