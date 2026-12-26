import "@fontsource/poppins/800.css";
import type { ReactNode } from "react";
import { AbsoluteFill, continueRender, delayRender, spring, useCurrentFrame, useVideoConfig } from "remotion";

// Wait for the font, so no frame is drawn with the wrong letters.
const fontReady = delayRender("Loading the caption font");
document.fonts.load("800 90px Poppins").then(() => continueRender(fontReady));

export const Caption = ({ children }: { children: ReactNode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 12, stiffness: 180 } });

  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 430 }}>
      <div
        style={{
          maxWidth: 900,
          textAlign: "center",
          textWrap: "balance",
          fontFamily: "Poppins",
          fontWeight: 800,
          fontSize: 92,
          lineHeight: 1.1,
          color: "white",
          WebkitTextStroke: "16px #14161f",
          paintOrder: "stroke fill",
          transform: `scale(${pop})`,
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};
