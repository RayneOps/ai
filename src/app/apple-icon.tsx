import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#101C2C",
          borderRadius: 40,
        }}
      >
        <svg width="112" height="112" viewBox="0 0 64 64">
          <rect x="16" y="12" width="12" height="40" rx="3" fill="#F8FAF9" />
          <path
            fillRule="evenodd"
            fill="#F8FAF9"
            d="M16 12 H40 C46.6 12 52 17.4 52 24 C52 30.6 46.6 36 40 36 H24 V12 Z M28 19 H40 C42.76 19 45 21.24 45 24 C45 26.76 42.76 29 40 29 H28 Z"
          />
          <path d="M24 36 L34 36 L50 52 L38 52 Z" fill="#F8FAF9" />
          <circle cx="40" cy="24" r="4.5" fill="#55C6A4" />
        </svg>
      </div>
    ),
    size,
  );
}
