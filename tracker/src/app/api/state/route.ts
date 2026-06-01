import { NextRequest, NextResponse } from "next/server";
import { sanitizeProgressData } from "@/lib/progress-types";
import { getRequestSession } from "@/lib/session";
import { getSupabaseAdmin } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const session = await getRequestSession(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("tracker_state")
    .select("progress,updated_at")
    .eq("user_id", session.sub)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: "Failed to load state" }, { status: 500 });
  }

  return NextResponse.json({
    progress: data?.progress ? sanitizeProgressData(data.progress) : null,
    updatedAt: data?.updated_at ?? null,
  });
}

export async function PUT(request: NextRequest) {
  const session = await getRequestSession(request);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const progress = sanitizeProgressData(body?.progress);

    const supabase = getSupabaseAdmin();
    const { error } = await supabase.from("tracker_state").upsert(
      {
        user_id: session.sub,
        progress,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" }
    );

    if (error) {
      return NextResponse.json({ error: "Failed to save state" }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }
}
