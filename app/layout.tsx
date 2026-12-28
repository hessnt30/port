import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Geist_Mono } from "next/font/google";
import NavBar from "@/components/NavBar";
import { socialUrls } from "@/components/SocialLinks";
import { SITE_URL } from "./site";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const title = "Nick Hess (Nicholas Hess) | Web Developer";
const description =
  "Nick Hess (Nicholas Hess) is a web developer who builds clean, thoughtful things for the web. See his projects and get in touch.";
const shareImage = {
  url: "/og-image.jpg",
  width: 1200,
  height: 630,
  alt: "Nick Hess playing guitar on stage",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  applicationName: "Nick Hess",
  authors: [{ name: "Nicholas Hess", url: SITE_URL }],
  creator: "Nicholas Hess",
  keywords: [
    "Nick Hess",
    "Nicholas Hess",
    "web developer",
    "software developer",
    "portfolio",
  ],
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
    },
  },
  openGraph: {
    type: "profile",
    firstName: "Nicholas",
    lastName: "Hess",
    url: "/",
    siteName: "Nick Hess",
    locale: "en_US",
    title,
    description,
    images: [shareImage],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [shareImage],
  },
  appleWebApp: {
    title: "Nick Hess",
    statusBarStyle: "default",
  },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: "Nick Hess",
      alternateName: "Nicholas Hess",
      givenName: "Nicholas",
      familyName: "Hess",
      url: SITE_URL,
      image: `${SITE_URL}${shareImage.url}`,
      jobTitle: "Web Developer",
      sameAs: socialUrls,
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "Nick Hess",
      alternateName: "Nicholas Hess",
      publisher: { "@id": `${SITE_URL}/#person` },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${geistMono.variable} ${bricolage.className} scroll-smooth`}
    >
      <body className="antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
          }}
        />
        <NavBar />
        {children}
      </body>
    </html>
  );
}
