import React, { useRef } from "react";
import { useInView } from "framer-motion";

export interface TextSegment {
  text: string;
  className?: string;
}

interface WordsPullUpMultiStyleProps {
  segments: TextSegment[];
  className?: string;
  delay?: number;
  as?: "h2" | "div";
}

export const WordsPullUpMultiStyle: React.FC<WordsPullUpMultiStyleProps> = ({
  segments,
  className = "",
  delay = 0,
  as = "div",
}) => {
  const containerRef = useRef<HTMLHeadingElement & HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: true, margin: "0px 0px -24px 0px" });
  const Tag = as;

  // Flatten all words across segments while preserving their corresponding className
  let globalWordCounter = 0;
  const wordTokens: { word: string; className: string; index: number }[] = [];

  segments.forEach((seg) => {
    const rawWords = seg.text.split(" ").filter((w) => w.length > 0);
    rawWords.forEach((word) => {
      wordTokens.push({
        word,
        className: seg.className || "",
        index: globalWordCounter++,
      });
    });
  });

  return (
    <Tag
      ref={containerRef}
      className={`inline-flex flex-wrap justify-center items-baseline select-none m-0 p-0 ${className}`}
      style={{
        fontSize: "inherit",
        fontWeight: "inherit",
        lineHeight: "inherit",
        margin: 0,
        padding: 0,
      }}
    >
      {wordTokens.map((item) => (
        <span
          key={item.index}
          className={`inline-flex mr-[0.28em] last:mr-0 ${item.className}`}
        >
          <span
            className={isInView ? "word-reveal inline-block" : "word-pending inline-block"}
            style={{ animationDelay: `${Math.min(delay, 0.1) + Math.min(item.index, 8) * 0.025}s` }}
          >
            {item.word}
          </span>
        </span>
      ))}
    </Tag>
  );
};

export default WordsPullUpMultiStyle;
