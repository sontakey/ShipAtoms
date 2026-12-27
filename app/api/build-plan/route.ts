import { bounded, inspect, PlannerError } from "@/lib/planner/github";

export const maxDuration = 30;

export async function POST(request: Request) {
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json")
    return Response.json({ error: "Expected JSON." }, { status: 415 });
  try {
    const body = JSON.parse(await bounded(request.body, 1024));
    return Response.json(await inspect(body?.repo), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    if (error instanceof PlannerError)
      return Response.json({ error: error.message }, { status: error.status });
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
}
