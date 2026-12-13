import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

const FRAME_FILENAME_PATTERN = /^ezgif-frame-(00[1-9]|0[1-9][0-9]|1[0-9]{2}|20[0-9]|210)\.jpg$/;

let cachedFramesDir: string | null = null;

async function resolveFramesDir(): Promise<string | null> {
  if (cachedFramesDir) return cachedFramesDir;
  const candidates = [
    path.resolve(process.cwd(), "..", "Landingpage", "bg_animated"),
    path.resolve(process.cwd(), "frontend", "Landingpage", "bg_animated"),
    path.resolve(process.cwd(), "..", "landing-page", "bg_animated"),
    path.resolve(process.cwd(), "frontend", "landing-page", "bg_animated"),
  ];

  for (const dir of candidates) {
    try {
      const stat = await fs.stat(dir);
      if (stat.isDirectory()) {
        cachedFramesDir = dir;
        return dir;
      }
    } catch {
      // Try next candidate
    }
  }
  return null;
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ frame: string }> }
) {
  const { frame } = await context.params;

  if (!FRAME_FILENAME_PATTERN.test(frame)) {
    return NextResponse.json({ error: "Invalid frame requested" }, { status: 400 });
  }

  const framesDir = await resolveFramesDir();
  if (!framesDir) {
    return NextResponse.json({ error: "Animation frames directory not found" }, { status: 404 });
  }

  const filePath = path.join(framesDir, frame);
  try {
    const buffer = await fs.readFile(filePath);
    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": "image/jpeg",
        "Content-Length": String(buffer.byteLength),
        "Cache-Control": "public, max-age=3600, must-revalidate",
      },
    });
  } catch {
    return NextResponse.json({ error: "Frame not found" }, { status: 404 });
  }
}
