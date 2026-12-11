import { ImageResponse } from "next/og";
import { bride, groom, site, weddingDate } from "@/lib/content";

export const alt = site.title;

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

// Pratinjau tautan (mis. di WhatsApp). Dibuat statis saat build.
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#613B44",
          padding: 36,
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            border: "2px solid rgba(218, 209, 197, 0.45)",
            borderRadius: 28,
            color: "#F7F4F0",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 26,
              letterSpacing: 12,
              color: "#DAD1C5",
            }}
          >
            THE WEDDING OF
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              marginTop: 28,
              fontSize: 124,
              fontWeight: 600,
              lineHeight: 1.1,
            }}
          >
            <span>{groom.nickname}</span>
            <span style={{ margin: "0 28px", color: "#B0BAC8", fontSize: 92 }}>&amp;</span>
            <span>{bride.nickname}</span>
          </div>
          <div
            style={{
              display: "flex",
              width: 120,
              height: 2,
              marginTop: 34,
              backgroundColor: "#6B8870",
            }}
          />
          <div
            style={{
              display: "flex",
              marginTop: 34,
              fontSize: 36,
              letterSpacing: 4,
              color: "#DAD1C5",
            }}
          >
            {weddingDate.dayLabel}
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
