import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/noto-sans-kr/wght.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "무색 MUSAEC · 블라인드 정책 스와이프",
  description: "정당과 인물 이름을 가린 정책 카드 10장. 내 선택을 공개 표결과 공약에 대조해 보세요.",
};
export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="ko"><body>{children}</body></html>;
}
