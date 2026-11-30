import { queryOptions } from "@tanstack/react-query";
import { portfolio as seed } from "./portfolio";
import { portfolioSchema, type PortfolioContent } from "./portfolio-schema";
export type Admin = { id: string; email: string };
export type Media = { id: string; url: string; name: string; type: "image" | "raw" | "video" };
export const initialContent = portfolioSchema.parse(seed);
const base = "/api/portfolio-admin";
export class AdminApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}
export async function adminRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${base}${path}`, {
      credentials: "same-origin",
      ...init,
      headers: {
        ...(init.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
        ...init.headers,
      },
    });
  } catch {
    throw new AdminApiError("Your Railway service is unavailable. Try again later.", 503);
  }
  if (!response.headers.get("content-type")?.includes("application/json"))
    throw new AdminApiError("Admin access will be available after Railway setup is complete.", 503);
  const result = await response.json();
  if (!response.ok)
    throw new AdminApiError(
      typeof result.error === "string" ? result.error : "The request could not be completed.",
      response.status,
    );
  return result as T;
}
export const sessionOptions = queryOptions({
  queryKey: ["admin-session"],
  queryFn: () => adminRequest<{ admin: Admin | null }>("/session"),
  retry: false,
  staleTime: 0,
});
export const contentOptions = queryOptions({
  queryKey: ["portfolio-content"],
  queryFn: async () => {
    try {
      const result = await adminRequest<{ content: unknown; revision: number }>("/content");
      return {
        content: result.content ? portfolioSchema.parse(result.content) : initialContent,
        revision: result.revision,
        connected: true,
      };
    } catch {
      return { content: initialContent, revision: 0, connected: false };
    }
  },
  staleTime: 0,
});
export type ContentResult = { content: PortfolioContent; revision: number; connected: boolean };
