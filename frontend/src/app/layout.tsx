import type { Metadata, Viewport } from "next";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#09090b",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://novacart.com"),
  title: "NovaCart - Premium AI-Powered Multi-Vendor Marketplace",
  description:
    "NovaCart is a premium AI-powered e-commerce marketplace with personalized recommendations, voice search, real-time order tracking, and intelligent shopping assistance. Shop electronics, fashion, home, and more.",
  keywords: [
    "ecommerce", "marketplace", "online shopping", "AI shopping",
    "electronics", "NovaCart", "premium store", "multi-vendor",
    "best deals", "online marketplace India",
  ],
  authors: [{ name: "NovaCart", url: "https://novacart.com" }],
  creator: "NovaCart Technologies",
  publisher: "NovaCart",
  manifest: "/manifest.json",
  icons: {
    icon: "/favicon.ico",
    apple: "/icons/icon-192x192.png",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "NovaCart",
    title: "NovaCart - Premium AI-Powered Marketplace",
    description: "Shop smart with AI-powered recommendations, voice search, and instant checkout.",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "NovaCart - Premium AI-Powered Marketplace",
    description: "Shop smart with AI-powered recommendations, voice search, and instant checkout.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-video-preview": -1, "max-image-preview": "large" },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
      suppressHydrationWarning
    >
      <head>
        <link rel="preconnect" href="https://images.unsplash.com" />
        <link rel="dns-prefetch" href="https://images.unsplash.com" />
        <link rel="manifest" href="/manifest.json" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="mobile-web-app-capable" content="yes" />
        <link rel="apple-touch-icon" href="/icons/icon-192x192.png" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', async () => {
                  const hostname = window.location.hostname;
                  const isLocalhost = hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '0.0.0.0' || hostname === '[::1]';
                  const isSecure = window.location.protocol === 'https:';

                  if (!isSecure || isLocalhost) {
                    try {
                      const registrations = await navigator.serviceWorker.getRegistrations();
                      await Promise.all(registrations.map((registration) => registration.unregister()));
                    } catch (error) {
                      console.warn('Service worker cleanup skipped', error);
                    }
                    return;
                  }

                  try {
                    await navigator.serviceWorker.register('/sw.js');
                  } catch (error) {
                    console.warn('Service worker registration skipped', error);
                  }
                });
              }
            `,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Store",
              name: "NovaCart",
              url: "https://novacart.com",
              description: "Premium AI-powered multi-vendor marketplace",
              image: "https://novacart.com/og-image.png",
              sameAs: [
                "https://facebook.com/novacart",
                "https://twitter.com/novacart",
                "https://instagram.com/novacart",
              ],
              address: {
                "@type": "PostalAddress",
                addressCountry: "IN",
              },
            }),
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
