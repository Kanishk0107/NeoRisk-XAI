import { NextRequest, NextResponse } from "next/server";
import { getModelBundle, predictAndExplain } from "@/lib/neoriskModel";

export async function GET() {
  const bundle = getModelBundle();
  return NextResponse.json({
    status: "ok",
    schema: bundle.schema,
    test_evaluation: bundle.test_evaluation,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const result = predictAndExplain(body);
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid input payload";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
