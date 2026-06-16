import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "be Giver be Taker",
  description:
    "자신의 경험을 나누고(Giver) 배우는(Taker) 자발적 지식 네트워크 형성",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
