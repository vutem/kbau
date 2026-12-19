import type { Metadata, Viewport } from "next";
import { ContentProvider } from "@/components/ContentProvider";
import { getContent } from "@/lib/store";
import { Anton, Archivo } from "next/font/google";
import "./globals.css";
import type { SiteContent } from "@/data/site";

const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton", display: "block", preload: true });
const archivo = Archivo({ subsets: ["latin"], variable: "--font-archivo", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const { brand, texts } = await getContent();
  const title = `${brand.name} | Hamburgueria artesanal em ${brand.city}/${brand.state}`;
  const description = `${brand.tagline}. ${texts.heroText} ${brand.address}, ${brand.city}. Peça pelo WhatsApp.`.slice(0, 300);
  return {
    metadataBase: new URL(brand.siteUrl || "https://example.com"),
    title,
    description,
    keywords: [`hamburgueria artesanal em ${brand.city}`, `hamburguer ${brand.city}`, `xis ${brand.city}`, "delivery de hamburguer", brand.name],
    alternates: { canonical: "/" },
    openGraph: { type: "website", locale: "pt_BR", url: "/", siteName: brand.name, title, description },
    twitter: { card: "summary_large_image", title, description },
    robots: { index: true, follow: true },
  };
}

export const viewport: Viewport = { themeColor: "#0b0b0b", width: "device-width", initialScale: 1 };

const dayIds = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function jsonLd({ brand, hours, products }: SiteContent) {
  return {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: brand.name,
    servesCuisine: ["Hambúrguer", "Lanches", "Xis"],
    priceRange: "$$",
    telephone: `+${brand.whatsapp}`,
    url: brand.siteUrl,
    image: brand.logoUrl || undefined,
    sameAs: [brand.instagramUrl],
    address: { "@type": "PostalAddress", streetAddress: brand.address, addressLocality: brand.city, addressRegion: brand.state, addressCountry: "BR" },
    openingHoursSpecification: hours.filter((h) => !h.closed).map((h) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: dayIds[h.day], opens: h.open, closes: h.close })),
    acceptsReservations: false,
    hasMenu: {
      "@type": "Menu",
      hasMenuSection: [
        {
          "@type": "MenuSection",
          name: "Cardápio",
          hasMenuItem: products.filter((p) => p.active !== false).map((p) => ({
            "@type": "MenuItem",
            name: p.name,
            description: p.description,
            offers: { "@type": "Offer", price: p.price.toFixed(2), priceCurrency: "BRL" },
          })),
        },
      ],
    },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const content = await getContent();
  return (
    <html lang="pt-BR" className={`${anton.variable} ${archivo.variable}`}>
      <body className="grain">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(content)).replace(/</g, "\\u003c") }} />
        <ContentProvider initial={content}>{children}</ContentProvider>
      </body>
    </html>
  );
}
