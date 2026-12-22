import { llmsText } from "@/lib/ai-information";

// Written once at build time as `out/llms.txt`: the site is a static export.
export const dynamic = "force-static";

export function GET() {
  return new Response(llmsText(), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
