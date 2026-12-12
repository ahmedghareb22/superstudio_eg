import { ImageResponse } from "next/og";

export const size = {
  width: 48,
  height: 48,
};
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: "12px",
        backgroundColor: "#0b0b0c",
        border: "1.5px solid rgba(244, 244, 241, 0.16)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: "-10px",
          right: "-10px",
          width: "30px",
          height: "30px",
          borderRadius: "9999px",
          background:
            "radial-gradient(circle, rgba(255, 31, 142, 0.55) 0%, rgba(255, 106, 0, 0.25) 55%, rgba(11, 11, 12, 0) 80%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: "-10px",
          left: "-10px",
          width: "30px",
          height: "30px",
          borderRadius: "9999px",
          background:
            "radial-gradient(circle, rgba(27, 43, 255, 0.6) 0%, rgba(58, 31, 143, 0.3) 55%, rgba(11, 11, 12, 0) 80%)",
        }}
      />
      <span
        style={{
          fontSize: "29px",
          fontWeight: 900,
          lineHeight: 1,
          letterSpacing: "-0.04em",
          color: "#f4f4f1",
          fontFamily: "sans-serif",
          marginTop: "-2px",
        }}
      >
        S
      </span>
      <div
        style={{
          position: "absolute",
          bottom: "5px",
          left: "10px",
          right: "10px",
          height: "3px",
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
