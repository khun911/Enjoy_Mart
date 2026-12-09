import type { Metadata } from "next";
import "./globals.css";
import { LanguageProvider } from "@/shared/context/LanguageContext";
import { CartProvider } from "@/shared/context/CartContext";
import { WishlistProvider } from "@/shared/context/WishlistContext";
import CartDrawer from "@/features/storefront/components/cart/CartDrawer";
import WishlistDrawer from "@/features/storefront/components/cart/WishlistDrawer";

export const metadata: Metadata = {
  title: "Enjoy-Mart | Discover. Shop. Enjoy.",
  description:
    "Find the best products at the best prices. Fast delivery. Easy returns.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="h-full antialiased font-sans"
    >
      <body className="min-h-full flex flex-col bg-white text-gray-900 selection:bg-blue-600 selection:text-white">
        <LanguageProvider>
          <CartProvider>
            <WishlistProvider>
              {children}
              <CartDrawer />
              <WishlistDrawer />
            </WishlistProvider>
          </CartProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
