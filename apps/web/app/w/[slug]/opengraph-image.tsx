import { ImageResponse } from "next/og";
import { prisma } from "@bestwishes/db";
import { STYLES } from "@bestwishes/video/styles";
import { Card } from "@/components/OgCard";

export const alt = "A New Year video wish";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function WishOgImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const wish = await prisma.wish.findUnique({ where: { slug } });
  const from = wish?.fromName ?? "Someone";
  const title = wish?.toName ? `${wish.toName}, ${from} sent you a wish!` : `${from} sent you a wish!`;
  const style = wish ? STYLES[wish.style] : null;
  return new ImageResponse(
    <Card title={title} subtitle={`▶ Tap to watch your ${style ? style.label.toLowerCase() + " " : ""}New Year video`} />,
    size,
  );
}
