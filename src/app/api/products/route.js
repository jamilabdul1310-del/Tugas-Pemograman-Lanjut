import { NextResponse } from "next/server";
import { getProductsWithDelay } from "@/lib/data";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const delay = Number(searchParams.get("delay") || 1200);
  const data = await getProductsWithDelay(Math.min(delay, 5000));
  return NextResponse.json(data, {
    headers: {
      "Cache-Control": "no-store"
    }
  });
}
