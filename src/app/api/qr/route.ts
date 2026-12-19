import { NextRequest, NextResponse } from "next/server";
import QRCode from "qrcode";
import { getAppUrl } from "@/lib/utils";

export async function GET(req: NextRequest) {
  const format = req.nextUrl.searchParams.get("format") || "png";
  const targetUrl = getAppUrl();

  if (format === "svg") {
    const svg = await QRCode.toString(targetUrl, {
      type: "svg",
      width: 512,
      margin: 2,
      color: {
        dark: "#10294A",
        light: "#FFFFFF",
      },
    });

    return new NextResponse(svg, {
      headers: {
        "Content-Type": "image/svg+xml",
        "Content-Disposition": 'attachment; filename="ignite-2027-voting-qr.svg"',
      },
    });
  }

  const pngBuffer = await QRCode.toBuffer(targetUrl, {
    type: "png",
    width: 1024,
    margin: 2,
    color: {
      dark: "#10294A",
      light: "#FFFFFF",
    },
  });

  return new NextResponse(new Uint8Array(pngBuffer), {
    headers: {
      "Content-Type": "image/png",
      "Content-Disposition": 'attachment; filename="ignite-2027-voting-qr.png"',
    },
  });
}
