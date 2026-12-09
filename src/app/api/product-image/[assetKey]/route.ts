import { type NextRequest } from "next/server";
import { GET as servePublicImage } from "../route";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// A distinct URL path for each public product or promotion prevents CDN cache
// collisions across different images on hosting providers that ignore query
// parameters by default. The original handler validates the exact upstream
// public-storage path, MIME type and size; this route adds no new privileges.
export async function GET(request: NextRequest) {
  return servePublicImage(request);
}
