import { readFile } from "node:fs/promises";
import path from "node:path";

export async function GET(request: Request) {
  const filePath = path.join(process.cwd(), "data", "source", "Cambodia-2026-Investor-Update.pdf");
  const payload = await readFile(filePath);
  const { searchParams } = new URL(request.url);
  const inline = searchParams.get("view") === "1";

  return new Response(payload, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": inline
        ? 'inline; filename="Cambodia-2026-Investor-Update.pdf"'
        : 'attachment; filename="Cambodia-2026-Investor-Update.pdf"',
      "Cache-Control": "public, max-age=3600",
    },
  });
}
