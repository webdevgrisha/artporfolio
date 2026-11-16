import { type AuthUser, authUserSchema } from "@/entities/user";
import { http } from "@/shared/api/http";

interface CreateSessionParams {
  idToken: string;
}

export function createSession({ idToken }: CreateSessionParams): Promise<AuthUser> {
  return http.post({
    path: "/auth/login",
    body: { idToken },
    schema: authUserSchema,
  });
}
