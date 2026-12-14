import { ImageResponse } from "next/og";
import { BUSINESS_LOCATION, siteConfig } from "@/config/site";

export const alt = `${siteConfig.name} — ${BUSINESS_LOCATION.cityEn}, ${BUSINESS_LOCATION.countryEn}`;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  const eyebrowText = `${BUSINESS_LOCATION.cityEn.toUpperCase()}, ${BUSINESS_LOCATION.countryEn.toUpperCase()} · BILINGUAL CREATIVE STUDIO`;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "64px",
        backgroundColor: "#0b0b0c",
        color: "#f4f4f1",
        position: "relative",
        overflow: "hidden",
        fontFamily: "sans-serif",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: "-120px",
          right: "-80px",
          width: "520px",
          height: "520px",
          borderRadius: "9999px",
          background:
            "radial-gradient(circle, rgba(255, 31, 142, 0.36) 0%, rgba(255, 106, 0, 0.22) 42%, rgba(11, 11, 12, 0) 72%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: "-140px",
          left: "-100px",
          width: "560px",
          height: "560px",
          borderRadius: "9999px",
          background:
            "radial-gradient(circle, rgba(27, 43, 255, 0.38) 0%, rgba(58, 31, 143, 0.28) 45%, rgba(11, 11, 12, 0) 74%)",
        }}
      />

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            padding: "10px 18px",
            borderRadius: "9999px",
            backgroundColor: "#111113",
            border: "1px solid rgba(255, 255, 255, 0.14)",
            fontSize: "18px",
            letterSpacing: "0.14em",
            color: "#9a9a95",
          }}
        >
          <span>{eyebrowText}</span>
        </div>

        <div style={{ display: "flex", gap: "10px" }}>
          <div
            style={{
              width: "16px",
              height: "16px",
              borderRadius: "9999px",
              backgroundColor: "#ff1f8e",
            }}
          />
          <div
            style={{
              width: "16px",
              height: "16px",
              borderRadius: "9999px",
              backgroundColor: "#ff6a00",
            }}
          />
          <div
            style={{
              width: "16px",
              height: "16px",
              borderRadius: "9999px",
              backgroundColor: "#1b2bff",
            }}
          />
          <div
            style={{
              width: "16px",
              height: "16px",
              borderRadius: "9999px",
              backgroundColor: "#3a1f8f",
            }}
          />
        </div>
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "20px",
        }}
      >
        <div
          style={{
            fontSize: "88px",
            fontWeight: 900,
            letterSpacing: "-0.03em",
            lineHeight: 0.95,
            color: "#f4f4f1",
          }}
        >
          SUPER STUDIO EG
        </div>
        <div
          style={{
            fontSize: "30px",
            fontWeight: 500,
            color: "#9a9a95",
          }}
        >
          Brands, Content &amp; Websites Built to Stand Out
        </div>
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "18px",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "6px",
            borderRadius: "9999px",
            background:
              "linear-gradient(120deg, #ff1f8e 0%, #ff6a00 35%, #1b2bff 70%, #3a1f8f 100%)",
          }}
        />
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: "20px",
            color: "#9a9a95",
          }}
        >
          <span>Identity · Social · Video · Web</span>
          <span>superstudioeg</span>
        </div>
      </div>
    </div>,
    {
      ...size,
    }
  );
}
