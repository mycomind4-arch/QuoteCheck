import { createFileRoute } from "@tanstack/react-router";

const json = (body: unknown, status = 503) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });

const methodNotAllowed = () =>
  new Response(
    JSON.stringify({ error: "method_not_allowed", message: "Use POST for this endpoint." }),
    {
      status: 405,
      headers: {
        Allow: "POST",
        "Cache-Control": "no-store",
        "Content-Type": "application/json; charset=utf-8",
      },
    },
  );

/** AI review is deliberately disabled in the free, browser-local release. */
export const Route = createFileRoute("/api/review")({
  server: {
    handlers: {
      GET: methodNotAllowed,
      OPTIONS: methodNotAllowed,
      POST: async () =>
        json({
          error: "ai_disabled",
          message:
            "AI review is disabled in this free release. Standard analysis remains available in your browser.",
        }),
    },
  },
});
