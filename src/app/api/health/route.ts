import { type NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic"; // Never cache this route

interface HealthResponse {
  status: "ok";
  timestamp: string;
  version: string;
}

export function GET(_request: NextRequest): NextResponse<HealthResponse> {
  return NextResponse.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    version: process.env["npm_package_version"] ?? "0.0.0",
  });
}
