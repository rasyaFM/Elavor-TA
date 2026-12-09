import "./globals.css";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Footer from "@/components/footer";
import Header from "@/components/header";
import { auth } from "@/auth";
import { SessionProvider } from "next-auth/react";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "ELAVOR — Marketplace Event Organizer",
    template: "%s | ELAVOR",
  },
  description:
    "Entire Leads All Event Organizer. Temukan dan kustomisasi paket Event Organizer terbaik dengan add-ons fleksibel.",
};

export default async function RootLayout({
  children,
}: React.PropsWithChildren) {
  const session = await auth();

  return (
    <html lang="id">
      <body className={`${inter.className} antialiased text-gray-900`}>
        <SessionProvider session={session}>
          <div className="background flex flex-col min-h-screen w-full">
            <Header />
            <main className="flex-1 w-full max-w-6xl px-4 sm:px-6 py-6 mx-auto">
              {children}
            </main>
            <Footer />
          </div>
        </SessionProvider>
      </body>
    </html>
  );
}
