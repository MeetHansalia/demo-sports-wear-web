import type { Metadata } from "next";
import { Barlow_Condensed, Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";
import { StorefrontProviders } from "@/contexts/StorefrontProviders";
import { Header } from "@/components/navigation/Header";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { PreviewModeBanner } from "@/components/common/PreviewModeBanner";
import { InlineScript } from "@/components/common/InlineScript";
import { FxMain, FxShell } from "@/components/fx";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const condensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-condensed",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "WE FIVE Sportswear — Quiet Power Within.",
    template: "%s | WE FIVE Sportswear",
  },
  description:
    "Architectural technical sportswear engineered for composure in motion. Explore sculpted essentials, weather-shielded outerwear, and interactive AI Size Guidance.",
};

const STRIP_LOCATOR_TARGET_ATTRS = `
(function () {
  var attr = "data-locator-target";
  var proto = Element.prototype;
  var originalSetAttribute = proto.setAttribute;
  var originalSetAttributeNS = proto.setAttributeNS;
  var originalToggleAttribute = proto.toggleAttribute;
  function isLocator(name) {
    return String(name).toLowerCase() === attr;
  }
  proto.setAttribute = function (name, value) {
    if (isLocator(name)) return;
    return originalSetAttribute.call(this, name, value);
  };
  proto.setAttributeNS = function (namespace, name, value) {
    if (isLocator(name)) return;
    return originalSetAttributeNS.call(this, namespace, name, value);
  };
  if (originalToggleAttribute) {
    proto.toggleAttribute = function (name, force) {
      if (isLocator(name)) return false;
      return originalToggleAttribute.call(this, name, force);
    };
  }
  function strip(node) {
    if (node && node.nodeType === 1 && node.hasAttribute(attr)) {
      node.removeAttribute(attr);
    }
  }
  function stripTree(root) {
    if (!root) return;
    strip(root);
    if (root.querySelectorAll) {
      root.querySelectorAll("[" + attr + "]").forEach(strip);
    }
  }
  stripTree(document.documentElement);
  var observer = new MutationObserver(function (mutations) {
    for (var i = 0; i < mutations.length; i++) {
      var mutation = mutations[i];
      if (mutation.type === "attributes") strip(mutation.target);
      for (var j = 0; j < mutation.addedNodes.length; j++) {
        stripTree(mutation.addedNodes[j]);
      }
    }
  });
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: [attr],
    childList: true,
    subtree: true,
  });
  function stop() {
    stripTree(document.documentElement);
    observer.disconnect();
    proto.setAttribute = originalSetAttribute;
    proto.setAttributeNS = originalSetAttributeNS;
    if (originalToggleAttribute) proto.toggleAttribute = originalToggleAttribute;
  }
  if (document.readyState === "complete") {
    setTimeout(stop, 1500);
  } else {
    window.addEventListener("load", function () {
      setTimeout(stop, 1500);
    });
  }
})();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${cormorant.variable} ${condensed.variable} fx-2050 antialiased`}
      suppressHydrationWarning
    >
      <head>
        <InlineScript html={STRIP_LOCATOR_TARGET_ATTRS} />
      </head>
      <body
        className="min-h-screen flex flex-col bg-[#070807] text-[#f3f4ee] overflow-x-clip"
        suppressHydrationWarning
      >
        <StorefrontProviders>
          <FxShell>
            <Header />
            <main className="flex-1">
              <FxMain>{children}</FxMain>
            </main>
            <Footer />
            <CartDrawer />
            <PreviewModeBanner />
          </FxShell>
        </StorefrontProviders>
      </body>
    </html>
  );
}
