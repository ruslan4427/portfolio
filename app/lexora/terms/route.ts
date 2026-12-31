import { htmlResponse } from "@/lib/lexora-legal/shell";
import { termsHtml } from "@/lib/lexora-legal/terms";

// Lexora app legal page (spec 41): plain HTML, outside the portfolio layout.
export const dynamic = "force-static";

export function GET() {
  return htmlResponse(termsHtml);
}
