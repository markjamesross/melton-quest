import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import TextSizeControl, { TEXT_SIZE_INIT_SCRIPT } from "@/components/TextSizeControl";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Melton Quest",
  description:
    "A friendly scam-safety game for Melton Mowbray, the Rural Capital of Food.",
};

const NAV = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Pie Shop" },
  { href: "/trail", label: "Pie Trail" },
  { href: "/room", label: "Escape Room" },
  { href: "/photo-check", label: "Photo Check" },
  { href: "/check", label: "Check a Message" },
  { href: "/call", label: "Practice Call" },
  { href: "/cards", label: "My Cards" },
];

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-GB"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: TEXT_SIZE_INIT_SCRIPT }} />
      </head>
      <body className="flex min-h-screen flex-col">
        <a
          href="#main"
          className="absolute left-2 top-2 z-50 -translate-y-24 rounded-lg bg-accent px-4 py-2 font-semibold text-accent-text focus:translate-y-0"
        >
          Skip to main content
        </a>
        <header className="border-b-4 border-accent bg-surface">
          <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Link href="/" className="inline-flex min-h-11 items-center text-3xl font-bold text-accent">
                Melton Quest
              </Link>
              <TextSizeControl />
            </div>
            <nav aria-label="Main">
              <ul className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                {NAV.map((n) => (
                  <li key={n.href}>
                    <Link
                      href={n.href}
                      className="flex min-h-12 items-center rounded-lg px-3 py-2 font-semibold text-foreground underline decoration-2 underline-offset-4 hover:bg-background"
                    >
                      {n.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </header>
        <main id="main" tabIndex={-1} className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
          {children}
        </main>
        <footer className="border-t-4 border-accent bg-surface">
          <div className="mx-auto max-w-5xl px-4 py-6">
            <p>
              <Link href="/privacy" className="inline-flex min-h-11 items-center font-semibold text-accent underline underline-offset-4">
                Privacy: we keep nothing about you
              </Link>
            </p>
            <p className="mt-2">
              <Link href="/credits" className="inline-flex min-h-11 items-center font-semibold text-accent underline underline-offset-4">
                Photo credits
              </Link>
            </p>
            <p className="mt-2 text-muted">
              Made for the AWS Amplify your Ideas competition
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
