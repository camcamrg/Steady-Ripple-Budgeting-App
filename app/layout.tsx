import type { Metadata, Viewport } from "next";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import InitColorSchemeScript from "@mui/material/InitColorSchemeScript";
import "@fontsource/lexend/300.css";
import "@fontsource/lexend/400.css";
import "@fontsource/lexend/500.css";
import "@fontsource/lexend/600.css";
import "@fontsource/lexend/700.css";
import "./globals.css";
import theme from "./theme";
import Analytics from "./Analytics";
import { BRAND } from "@/lib/brand";
import { SITE } from "@/lib/site";

// SEO / AEO metadata (see ADR-0007). Shared facts come from lib/site + lib/brand
// so every metadata surface agrees. The og:image / twitter:image are filled in
// automatically by app/opengraph-image.tsx — no need to list them here.
export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: SITE.title,
    // Child pages set just their name; it becomes e.g. "Account · Steady Ripple".
    template: `%s · ${BRAND.name}`,
  },
  description: SITE.description,
  applicationName: BRAND.name,
  keywords: [
    "ADHD budgeting app",
    "ADHD-friendly budgeting",
    "safe to spend",
    "budgeting and tasks together",
    "money and time management",
    "calm budgeting app",
  ],
  authors: [{ name: BRAND.name }],
  creator: BRAND.name,
  category: "finance",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: BRAND.name,
    url: SITE.url,
    title: SITE.title,
    description: SITE.description,
    locale: SITE.locale,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE.title,
    description: SITE.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  // Google Search Console verification (see ADR-0010). Set the token in
  // NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION; when unset, no tag is emitted.
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Colour the browser chrome to match the app's light/dark background.
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: BRAND.cream },
    { media: "(prefers-color-scheme: dark)", color: BRAND.charcoal },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  // suppressHydrationWarning: InitColorSchemeScript sets the color-scheme
  // attribute on <html> before React hydrates, so we tell React not to warn
  // about that expected difference.
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        {/* Runs before paint to apply the saved light/dark choice with no flash. */}
        <InitColorSchemeScript attribute="data-mui-color-scheme" />
        {/* MUI's style registry for the Next.js App Router. */}
        <AppRouterCacheProvider>
          {/* Makes the theme available to every component. */}
          <ThemeProvider theme={theme}>
            {/* Calm, consistent base styles app-wide. */}
            <CssBaseline />
            {children}
          </ThemeProvider>
        </AppRouterCacheProvider>
        {/* Google Analytics — inert unless NEXT_PUBLIC_GA_ID is set. */}
        <Analytics />
      </body>
    </html>
  );
}
