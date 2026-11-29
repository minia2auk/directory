import data from "../../directory.json";
import chains from "../../chains.json";

export const dynamic = "force-static";

/** The listings exactly as stored, plus the chain table, for agents and tools. */
export function GET() {
  return Response.json(
    { ...data, chains: chains.chains },
    { headers: { "Access-Control-Allow-Origin": "*" } },
  );
}
