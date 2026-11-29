import connectDB from "@/lib/mongodb";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const mongoose = await connectDB();
    const state = mongoose.connection.readyState;
    const connected = state === 1;

    const databaseName = connected
      ? mongoose.connection.db?.databaseName
      : undefined;

    return NextResponse.json({
      status: "ok",
      app: "appointment-recovery",
      database: connected ? "connected" : "connecting",
      ...(databaseName ? { databaseName } : {}),
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Database connection failed";

    return NextResponse.json(
      {
        status: "error",
        app: "appointment-recovery",
        database: "disconnected",
        message,
      },
      { status: 503 },
    );
  }
}