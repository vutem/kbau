import { ImageResponse } from "next/og";
import { getContent } from "@/lib/store";

export const dynamic = "force-static";
export const alt = "Hamburgueria artesanal";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OG() {
  const { brand } = await getContent();
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "radial-gradient(circle at 75% 60%, #5a1d06 0%, #0b0b0b 60%)", color: "#f5ebdd" }}>
        <div style={{ fontSize: 28, color: "#ff8a3d", display: "flex" }}>{`${brand.city} · ${brand.state}`}</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          {brand.name.toUpperCase().split(" ").slice(0, 2).map((w, i) => (
            <div key={i} style={{ fontSize: 150, fontWeight: 900, lineHeight: 0.9, letterSpacing: -4, display: "flex", color: i === 1 ? "#ff5a1f" : "#f5ebdd" }}>{w}</div>
          ))}
        </div>
        <div style={{ fontSize: 34, display: "flex" }}>{brand.tagline}</div>
      </div>
    ),
    size
  );
}
