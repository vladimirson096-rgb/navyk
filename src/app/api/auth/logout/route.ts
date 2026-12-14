import { NextResponse } from "next/server";
import { clearSession } from "@/lib/server/auth";
import { env } from "@/lib/server/env";

export async function POST() {
  await clearSession();
  return NextResponse.redirect(`${env.APP_URL}/`, 303);
}
