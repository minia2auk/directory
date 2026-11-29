import { ImageResponse } from "next/og";
import { Logo } from "@/components/Logo";
import { brand } from "@/lib/brand";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  // The mark fills the tile edge to edge; iOS rounds the corners itself.
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        backgroundColor: brand.lime,
      }}
    >
      <Logo size={180} fill={brand.lime} ink={brand.ink} />
    </div>,
    size,
  );
}
