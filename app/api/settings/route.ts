import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

export const runtime = "nodejs";

const DB_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DB_DIR, "settings.sqlite");

function openDb() {
  fs.mkdirSync(DB_DIR, { recursive: true });
  const db = new DatabaseSync(DB_FILE);
  db.exec(
    "CREATE TABLE IF NOT EXISTS settings (slug TEXT PRIMARY KEY, data TEXT NOT NULL, updated_at INTEGER NOT NULL)",
  );
  return db;
}

export async function GET(request: NextRequest) {
  const slug = request.nextUrl.searchParams.get("slug");
  if (!slug) {
    return NextResponse.json({ error: "slug is required" }, { status: 400 });
  }

  const db = openDb();
  try {
    const row = db.prepare("SELECT data FROM settings WHERE slug = ?").get(slug) as
      | { data: string }
      | undefined;
    if (!row) return NextResponse.json({ settings: null });
    try {
      return NextResponse.json({ settings: JSON.parse(row.data) });
    } catch {
      return NextResponse.json({ settings: null });
    }
  } finally {
    db.close();
  }
}

export async function POST(request: NextRequest) {
  let body: { slug?: unknown; settings?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid JSON body" }, { status: 400 });
  }

  const slug = body?.slug;
  const settings = body?.settings;
  if (typeof slug !== "string" || !slug.trim()) {
    return NextResponse.json({ error: "slug is required" }, { status: 400 });
  }
  if (settings === undefined) {
    return NextResponse.json({ error: "settings are required" }, { status: 400 });
  }

  const db = openDb();
  try {
    db.prepare(
      "INSERT INTO settings (slug, data, updated_at) VALUES (?, ?, ?) ON CONFLICT(slug) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at",
    ).run(slug, JSON.stringify(settings), Date.now());
  } finally {
    db.close();
  }

  return NextResponse.json({ ok: true });
}