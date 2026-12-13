import "./globals.css";
import type { Metadata, Viewport } from "next";
import Footer from "@/components/footer";
import Header from "@/components/header";
import { auth } from "@/auth";
import { SessionProvider } from "next-auth/react";
import { fontBody, fontDisplay } from "@/lib/fonts";

export const metadata: Metadata = {
  title: {
    default: "ELAVOR — Marketplace Event Organizer",
    template: "%s | ELAVOR",
  },
  description:
    "Entire Leads All Event Organizer. Temukan dan kustomisasi paket Event Organizer terbaik dengan add-ons fleksibel.",
};

// Wajib untuk responsif di HP: tanpa ini browser mobile merender lebar desktop.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#040619",
};

export default async function RootLayout({
  children,
}: React.PropsWithChildren) {
  const session = await auth();

  return (
    <html lang="id" className={`${fontBody.variable} ${fontDisplay.variable}`}>
      <body>
        <SessionProvider session={session}>
          <div className="flex min-h-screen w-full flex-col">
            <Header />
            <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
              {children}
            </main>
            <Footer />
          </div>
        </SessionProvider>
      </body>
    </html>
  );
}
