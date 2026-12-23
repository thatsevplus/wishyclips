import { ImageResponse } from "next/og";
import { Card } from "@/components/OgCard";

export const alt = "wishyclips — Little clips for big moments.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(<Card title="Little clips for big moments." subtitle="Wish New Year to your loved ones with funny videos." />, size);
}
