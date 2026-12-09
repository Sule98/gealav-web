import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    mode: "prototype",
    content: "local",
    contactDeliveryEnabled: Boolean(process.env.SMTP_HOST && process.env.CONTACT_TO),
  });
}
