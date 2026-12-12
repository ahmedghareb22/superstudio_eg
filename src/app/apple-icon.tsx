import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: "40px",
        backgroundColor: "#0b0b0c",
        border: "4px solid rgba(244, 244, 241, 0.14)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: "-34px",
          right: "-34px",
          width: "110px",
          height: "110px",
          borderRadius: "9999px",
          background:
            "radial-gradient(circle, rgba(255, 31, 142, 0.5) 0%, rgba(255, 106, 0, 0.25) 55%, rgba(11, 11, 12, 0) 78%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: "-36px",
          left: "-36px",
          width: "116px",
          height: "116px",
          borderRadius: "9999px",
          background:
            "radial-gradient(circle, rgba(27, 43, 255, 0.55) 0%, rgba(58, 31, 143, 0.28) 55%, rgba(11, 11, 12, 0) 78%)",
        }}
      />
      <span
        style={{
          fontSize: "104px",
          fontWeight: 900,
          lineHeight: 1,
          letterSpacing: "-0.04em",
          color: "#f4f4f1",
          fontFamily: "sans-serif",
          marginTop: "-8px",
        }}
      >
        S
      </span>
      <div
        style={{
          position: "absolute",
          bottom: "20px",
          left: "38px",
          right: "38px",
          height: "10px",
          borderRadius: "9999px",
          background: "linear-gradient(90deg, #ff1f8e 0%, #ff6a00 48%, #1b2bff 100%)",
        }}
      />
    </div>,
    {
      ...size,
    }
  );
}
