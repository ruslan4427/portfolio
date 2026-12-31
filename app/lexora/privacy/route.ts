import { htmlResponse } from "@/lib/lexora-legal/shell";
import { privacyHtml } from "@/lib/lexora-legal/privacy";

// Lexora app legal page (spec 41): plain HTML, outside the portfolio layout.
export const dynamic = "force-static";

export function GET() {
  return htmlResponse(privacyHtml);
}
