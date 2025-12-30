import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const qrCode = await prisma.qRCode.findUnique({
      where: { userId: session.user.id },
      include: { pageConfig: true },
    });

    if (!qrCode || !qrCode.pageConfig) {
      return NextResponse.json(
        { error: "Page config not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ...qrCode.pageConfig,
      components: JSON.parse(qrCode.pageConfig.components),
    });
  } catch (error) {
    console.error("Get page config error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { title, backgroundColor, components } = await request.json();

    const qrCode = await prisma.qRCode.findUnique({
      where: { userId: session.user.id },
    });

    if (!qrCode) {
      return NextResponse.json(
        { error: "QR code not found" },
        { status: 404 }
      );
    }

    const pageConfig = await prisma.pageConfig.upsert({
      where: { qrCodeId: qrCode.id },
      update: {
        title: title || "My Page",
        backgroundColor: backgroundColor || "#ffffff",
        components: JSON.stringify(components || []),
      },
      create: {
        qrCodeId: qrCode.id,
        title: title || "My Page",
        backgroundColor: backgroundColor || "#ffffff",
        components: JSON.stringify(components || []),
      },
    });

    return NextResponse.json({
      ...pageConfig,
      components: JSON.parse(pageConfig.components),
    });
  } catch (error) {
    console.error("Save page config error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

