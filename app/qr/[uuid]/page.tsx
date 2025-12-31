import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { PageRenderer } from "@/components/PageRenderer";

interface PageProps {
  params: Promise<{
    uuid: string;
  }>;
}

export default async function QRPage({ params }: PageProps) {
  const { uuid } = await params;
  const qrCode = await prisma.qRCode.findUnique({
    where: { uuid },
    include: { pageConfig: true },
  });

  if (!qrCode || !qrCode.pageConfig) {
    notFound();
  }

  const components = JSON.parse(qrCode.pageConfig.components);

  return (
    <PageRenderer
      title={qrCode.pageConfig.title}
      backgroundColor={qrCode.pageConfig.backgroundColor}
      secondaryColor={qrCode.pageConfig.secondaryColor || undefined}
      backgroundType={(qrCode.pageConfig.backgroundType as "solid" | "gradient") || "solid"}
      titleColor={qrCode.pageConfig.titleColor || undefined}
      components={components}
    />
  );
}

