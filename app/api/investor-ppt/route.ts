import { readFile } from "node:fs/promises";
import path from "node:path";

export async function GET() {
  const filePath = path.join(process.cwd(), "data", "source", "Cambodia-2026-Investor-Update.pptx");
  const payload = await readFile(filePath);

  return new Response(payload, {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      "Content-Disposition": 'inline; filename="Cambodia-2026-Investor-Update.pptx"',
      "Cache-Control": "public, max-age=3600",
    },
  });
}
