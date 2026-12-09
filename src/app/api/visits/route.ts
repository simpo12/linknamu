import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

type VisitDoc = { _id: string; count: number };

const collection = async () =>
  (await getDb()).collection<VisitDoc>("visits");

// 현재 방문자 수만 조회 (증가시키지 않음)
export async function GET() {
  const doc = await (await collection()).findOne({ _id: "total" });
  return NextResponse.json({ count: doc?.count ?? 0 });
}

// 방문 1회 기록 후 최신 방문자 수 반환
export async function POST() {
  const result = await (await collection()).findOneAndUpdate(
    { _id: "total" },
    { $inc: { count: 1 } },
    { upsert: true, returnDocument: "after" }
  );
  return NextResponse.json({ count: result?.count ?? 1 });
}
