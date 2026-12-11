import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { bride, groom, site, weddingDate } from "@/lib/content";

export const alt = site.title;

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

// Pratinjau tautan (mis. di WhatsApp). Dibuat statis saat build dengan foto Hero.
export default async function OpenGraphImage() {
  const heroBuffer = await readFile(path.join(process.cwd(), "public", "images", "Hero.jpeg"));
  const heroDataUri = `data:image/jpeg;base64,${heroBuffer.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #2C2224 0%, #4A2B33 55%, #2C2224 100%)",
          padding: 34,
          position: "relative",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            border: "2px solid rgba(218, 209, 197, 0.35)",
            borderRadius: 24,
            padding: "40px 56px",
            position: "relative",
            color: "#F7F4F0",
          }}
        >
          {/* Siku sudut Art-Deco */}
          <div
            style={{
              display: "flex",
              position: "absolute",
              top: 14,
              left: 14,
              width: 26,
              height: 26,
              borderTop: "3px solid rgba(218, 209, 197, 0.7)",
              borderLeft: "3px solid rgba(218, 209, 197, 0.7)",
            }}
          />
          <div
            style={{
              display: "flex",
              position: "absolute",
              top: 14,
              right: 14,
              width: 26,
              height: 26,
              borderTop: "3px solid rgba(218, 209, 197, 0.7)",
              borderRight: "3px solid rgba(218, 209, 197, 0.7)",
            }}
          />
          <div
            style={{
              display: "flex",
              position: "absolute",
              bottom: 14,
              left: 14,
              width: 26,
              height: 26,
              borderBottom: "3px solid rgba(218, 209, 197, 0.7)",
              borderLeft: "3px solid rgba(218, 209, 197, 0.7)",
            }}
          />
          <div
            style={{
              display: "flex",
              position: "absolute",
              bottom: 14,
              right: 14,
              width: 26,
              height: 26,
              borderBottom: "3px solid rgba(218, 209, 197, 0.7)",
              borderRight: "3px solid rgba(218, 209, 197, 0.7)",
            }}
          />

          {/* Potret lengkung pasangan di sisi kiri */}
          <div
            style={{
              display: "flex",
              width: 370,
              height: 468,
              borderTopLeftRadius: 190,
              borderTopRightRadius: 190,
              borderBottomLeftRadius: 18,
              borderBottomRightRadius: 18,
              border: "2px solid rgba(218, 209, 197, 0.55)",
              padding: 10,
              backgroundColor: "rgba(44, 34, 36, 0.6)",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={heroDataUri}
              alt={site.title}
              width={346}
              height={444}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "58% center",
                borderTopLeftRadius: 180,
                borderTopRightRadius: 180,
                borderBottomLeftRadius: 12,
                borderBottomRightRadius: 12,
              }}
            />
          </div>

          {/* Tipografi undangan di sisi kanan */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              width: 600,
              textAlign: "center",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 64,
                height: 64,
                borderRadius: 999,
                border: "1.5px solid rgba(218, 209, 197, 0.55)",
                fontSize: 22,
                fontFamily: "Georgia, serif",
                fontStyle: "italic",
                color: "#F7F4F0",
              }}
            >
              A&amp;Q
            </div>

            <div
              style={{
                display: "flex",
                marginTop: 22,
                fontSize: 20,
                letterSpacing: 10,
                color: "#DAD1C5",
              }}
            >
              THE WEDDING OF
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                marginTop: 18,
                fontSize: 82,
                fontFamily: "Georgia, serif",
                fontStyle: "italic",
                lineHeight: 1.05,
                color: "#F7F4F0",
              }}
            >
              <span>{groom.nickname}</span>
              <span
                style={{
                  fontSize: 44,
                  fontStyle: "normal",
                  color: "#B0BAC8",
                  margin: "4px 0",
                }}
              >
                &amp;
              </span>
              <span>{bride.nickname}</span>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                marginTop: 26,
              }}
            >
              <div style={{ display: "flex", width: 56, height: 2, backgroundColor: "rgba(218, 209, 197, 0.45)" }} />
              <div style={{ display: "flex", width: 10, height: 10, backgroundColor: "#6B8870", transform: "rotate(45deg)" }} />
              <div style={{ display: "flex", width: 56, height: 2, backgroundColor: "rgba(218, 209, 197, 0.45)" }} />
            </div>

            <div
              style={{
                display: "flex",
                marginTop: 24,
                fontSize: 26,
                letterSpacing: 3,
                color: "#DAD1C5",
              }}
            >
              {weddingDate.dayLabel}
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
