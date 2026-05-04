import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: '随感 (Reflect)',
  description: '你的个人数字灵感收集器',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-cn" className="dark">
      <body className={inter.className + " bg-black flex justify-center items-center h-screen w-screen overflow-hidden"}>
        <div className="device-container bg-base relative overflow-hidden flex flex-col text-white">
          <div className="absolute top-[10px] left-1/2 -translate-x-1/2 w-[120px] h-[35px] bg-[#000] rounded-[20px] z-50"></div>
          {children}
        </div>
      </body>
    </html>
  );
}
