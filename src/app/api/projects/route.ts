import { NextResponse } from "next/server";
import { registry } from "@/lib/projects";

export function GET() {
  return NextResponse.json(registry);
}
