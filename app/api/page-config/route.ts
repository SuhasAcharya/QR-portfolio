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

    const url = `${process.env.NEXTAUTH_URL || "http://localhost:3000"}/qr/${qrCode.uuid}`;
    
    let components = [];
    try {
      components = JSON.parse(qrCode.pageConfig.components);
    } catch (e) {
      console.error("Error parsing components in GET:", e);
      components = [];
    }
    
    return NextResponse.json({
      title: qrCode.pageConfig.title || "My Page",
      backgroundColor: qrCode.pageConfig.backgroundColor || "#ffffff",
      secondaryColor: qrCode.pageConfig.secondaryColor || undefined,
      backgroundType: (qrCode.pageConfig.backgroundType as "solid" | "gradient") || "solid",
      titleColor: qrCode.pageConfig.titleColor || undefined,
      components: components,
      uuid: qrCode.uuid,
      qrUrl: url,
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

    const body = await request.json();
    const { title, backgroundColor, secondaryColor, backgroundType, titleColor, components } = body;

    console.log("Received payload:", { title, backgroundColor, secondaryColor, backgroundType, titleColor, componentsCount: components?.length });

    const qrCode = await prisma.qRCode.findUnique({
      where: { userId: session.user.id },
    });

    if (!qrCode) {
      return NextResponse.json(
        { error: "QR code not found" },
        { status: 404 }
      );
    }

    // Validate and prepare data
    let componentsArray = [];
    try {
      if (Array.isArray(components)) {
        componentsArray = components;
      } else if (components) {
        // If it's a string, try to parse it
        componentsArray = JSON.parse(components);
      }
    } catch (e) {
      console.error("Error parsing components:", e);
      componentsArray = [];
    }

    const updateData: any = {
      title: title || "My Page",
      backgroundColor: backgroundColor || "#ffffff",
      components: JSON.stringify(componentsArray),
    };

    // Only include optional fields if they are provided and valid
    if (secondaryColor && typeof secondaryColor === "string" && secondaryColor.trim() !== "") {
      updateData.secondaryColor = secondaryColor.trim();
    } else {
      updateData.secondaryColor = null;
    }

    if (backgroundType && (backgroundType === "gradient" || backgroundType === "solid")) {
      updateData.backgroundType = backgroundType;
    } else {
      updateData.backgroundType = "solid";
    }

    if (titleColor && typeof titleColor === "string" && titleColor.trim() !== "") {
      updateData.titleColor = titleColor.trim();
    } else {
      updateData.titleColor = null;
    }

    const pageConfig = await prisma.pageConfig.upsert({
      where: { qrCodeId: qrCode.id },
      update: updateData,
      create: {
        qrCodeId: qrCode.id,
        ...updateData,
      },
    });

    return NextResponse.json({
      title: pageConfig.title,
      backgroundColor: pageConfig.backgroundColor,
      secondaryColor: pageConfig.secondaryColor || undefined,
      backgroundType: (pageConfig.backgroundType as "solid" | "gradient") || "solid",
      titleColor: pageConfig.titleColor || undefined,
      components: JSON.parse(pageConfig.components),
    });
  } catch (error: any) {
    console.error("Save page config error:", error);
    console.error("Error details:", {
      message: error?.message,
      stack: error?.stack,
      name: error?.name,
    });
    return NextResponse.json(
      { error: "Internal server error", details: process.env.NODE_ENV === "development" ? error?.message : undefined },
      { status: 500 }
    );
  }
}

