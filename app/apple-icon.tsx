import { ImageResponse } from "next/og";
import { OgLogo } from "../components/og";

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
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#D2FF4D",
      }}
    >
      <OgLogo size={180} />
    </div>,
    size,
  );
}
