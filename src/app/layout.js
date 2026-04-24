import { Open_Sans } from "next/font/google";
import "./styles/globals.scss";
import Header from "./components/Header/Header";
import Footer from "./components/Footer/Footer";
import { Providers } from "./components/Provider/Provider";
import { Suspense } from "react";
import LoadingComman from "./components/LoadingComman/LoadingComman";

const openSans = Open_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-open-sans",
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata = {
  title: "Doctor",
  description: "Completed U.S. Medical Licensing Examination (essential).",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={openSans.variable} suppressHydrationWarning>
      <body>
        <Providers>
          <Header />
          <Suspense fallback={<LoadingComman />}>
            {children}
          </Suspense>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
