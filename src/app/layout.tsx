import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import Script from "next/script";
import "./globals.css";
import { blogs, siteConfig } from "@/lib/content";
import { AdBlockRecovery } from "@/components/AdBlockRecovery";
import { AwinMasterTag } from "@/components/AwinMasterTag";
import { FundingChoicesCMP } from "@/components/FundingChoicesCMP";
import { getAdSenseClientId, getAdSensePublisherId } from "@/lib/adsense";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const siteUrl = siteConfig.url.replace(/\/$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  alternates: {
    canonical: siteUrl,
  },
  openGraph: {
    title: siteConfig.name,
    description: siteConfig.description,
    url: siteUrl,
    locale: "es_ES",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const adsenseClientId = getAdSenseClientId();
  const adsensePublisherId = getAdSensePublisherId();
  const gaMeasurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();
  const enableAdBlockRecovery = process.env.NEXT_PUBLIC_ENABLE_AD_BLOCK_RECOVERY === "true";

  return (
    <html lang="es" className={`${inter.variable}`}>
      <head>
        <meta name="google-site-verification" content="Nqji50RGucCAGjW-FjaPSLdgFOp5G4BdI00fYAX4Fi4" />
        {adsensePublisherId ? (
          <meta name="google-adsense-account" content={`ca-${adsensePublisherId}`} />
        ) : null}
        <meta
          name="impact-site-verification"
          content="dad03742-efc8-4cf2-9c22-38aa6a1b9d53"
          {...{ value: "dad03742-efc8-4cf2-9c22-38aa6a1b9d53" }}
        />
        {gaMeasurementId || adsenseClientId ? (
          <Script id="google-consent-defaults" strategy="beforeInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('consent', 'default', {
                'ad_storage': 'denied',
                'ad_user_data': 'denied',
                'ad_personalization': 'denied',
                'analytics_storage': 'denied',
                'wait_for_update': 500,
                'region': ['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IS','IE','IT','LV','LI','LT','LU','MT','NL','NO','PL','PT','RO','SK','SI','ES','SE','GB','CH']
              });
              gtag('consent', 'default', {
                'ad_storage': 'granted',
                'ad_user_data': 'granted',
                'ad_personalization': 'granted',
                'analytics_storage': 'granted'
              });
            `}
          </Script>
        ) : null}
        {gaMeasurementId ? (
          <>
            <Script
              id="google-analytics-tag"
              strategy="lazyOnload"
              src={`https://www.googletagmanager.com/gtag/js?id=${gaMeasurementId}`}
            />
            <Script id="google-analytics-config" strategy="lazyOnload">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${gaMeasurementId}');
              `}
            </Script>
          </>
        ) : null}
        {adsenseClientId ? (
          <>
            <Script
              id="adsbygoogle-init"
              strategy="afterInteractive"
              src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClientId}`}
              crossOrigin="anonymous"
            />
            {/* CMP/Funding Choices — required for EEA/UK/Switzerland consent. Always on when AdSense is enabled. */}
            <FundingChoicesCMP clientId={adsenseClientId} />
            {enableAdBlockRecovery ? <AdBlockRecovery clientId={adsenseClientId} /> : null}
          </>
        ) : null}
        {/* Awin Publisher MasterTag — powers every plugin activated in the Awin
            panel (adMission disclosure, Convert-a-Link, Bounceless Tracking,
            wecantrack). Lazy-loaded so it stays out of the LCP path. */}
        <AwinMasterTag publisherId={process.env.NEXT_PUBLIC_AWIN_PUBLISHER_ID ?? null} />
      </head>
      <body className="min-h-screen antialiased">
        <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
            <div className="flex items-center gap-8">
              <Link href="/" className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-md bg-slate-950 text-sm font-bold text-white">
                  L
                </div>
                <span className="hidden text-lg font-semibold tracking-tight text-slate-950 sm:block">
                  {siteConfig.name}
                </span>
              </Link>
              <nav className="hidden items-center gap-6 text-sm font-semibold text-slate-700 md:flex">
                {blogs.map((blog) => (
                  <Link
                    key={blog.slug}
                    href={`/${blog.slug}`}
                    className="transition hover:text-slate-950"
                  >
                    {blog.name}
                  </Link>
                ))}
                <Link href="/herramientas" className="transition hover:text-slate-950">
                  Herramientas
                </Link>
              </nav>
            </div>

            <Link
              href="/contacto"
              className="hidden rounded-md border border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-800 transition hover:border-slate-500 sm:inline-flex"
            >
              Contacto
            </Link>
          </div>
          {/* Mobile nav */}
          <div className="border-t border-slate-200 md:hidden">
            <nav className="flex items-center gap-4 overflow-x-auto px-4 py-3 text-sm font-semibold text-slate-700 scrollbar-hide">
              {blogs.map((blog) => (
                <Link
                  key={blog.slug}
                  href={`/${blog.slug}`}
                  className="shrink-0 transition hover:text-slate-950"
                >
                  {blog.name}
                </Link>
              ))}
              <Link href="/herramientas" className="shrink-0 transition hover:text-slate-950">
                Herramientas
              </Link>
              <Link href="/contacto" className="shrink-0 transition hover:text-slate-950">
                Contacto
              </Link>
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer className="border-t border-slate-200 bg-white">
          <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 text-sm text-slate-600 md:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))]">
            <div>
              <p className="text-base font-semibold text-slate-950">{siteConfig.name}</p>
              <p className="mt-3 max-w-md leading-6">
                Guías, comparativas y herramientas para decidir mejor antes de
                comprar tecnología, probar una app o entender un coche eléctrico.
              </p>
              <p className="mt-4 text-xs leading-5 text-slate-600">
                Proyecto editorial para lectores en España. La publicidad y los
                enlaces afiliados se separan del criterio editorial.
              </p>
            </div>
            <div className="grid gap-2">
              <p className="font-semibold text-slate-950">Secciones</p>
              {blogs.map((blog) => (
                <Link key={blog.slug} href={`/${blog.slug}`} className="hover:text-slate-950">
                  {blog.name}
                </Link>
              ))}
              <Link href="/herramientas" className="hover:text-slate-950">
                Herramientas
              </Link>
            </div>
            <div className="grid gap-2">
              <p className="font-semibold text-slate-950">Editorial</p>
              <Link href="/sobre-nosotros" className="hover:text-slate-950">
                Sobre nosotros
              </Link>
              <Link href="/politica-editorial" className="hover:text-slate-950">
                Política editorial
              </Link>
              <Link href="/contacto" className="hover:text-slate-950">
                Contacto
              </Link>
            </div>
            <div className="grid gap-2">
              <p className="font-semibold text-slate-950">Legal</p>
              <Link href="/privacidad" className="hover:text-slate-950">
                Privacidad
              </Link>
              <Link href="/terminos" className="hover:text-slate-950">
                Términos
              </Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
