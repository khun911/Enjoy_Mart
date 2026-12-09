"use client";

import React, { useState } from "react";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
// Layout Components
import TopBar from "@/features/storefront/components/layout/TopBar";
import Navbar from "@/features/storefront/components/layout/Navbar";
import CategoryNav from "@/features/storefront/components/layout/CategoryNav";
import Sidebar from "@/features/storefront/components/layout/Sidebar";
import Footer from "@/features/storefront/components/layout/Footer";
import OrdersModal from "@/features/storefront/components/layout/OrdersModal";
import ContactModal from "@/features/storefront/components/layout/ContactModal";

// Home Page Section Components
import Hero from "@/features/storefront/components/home/Hero";
import TrustBadges from "@/features/storefront/components/home/TrustBadges";
import DealsSection from "@/features/storefront/components/home/DealsSection";
import PromoBanners from "@/features/storefront/components/home/PromoBanners";
import ShopByCategory from "@/features/storefront/components/home/ShopByCategory";
import BestSellers from "@/features/storefront/components/home/BestSellers";
import BrandPartners from "@/features/storefront/components/home/BrandPartners";
import FeaturedProducts from "@/features/storefront/components/home/FeaturedProducts";
import CustomerReviewsSection from "@/features/storefront/components/home/CustomerReviewsSection";
import NewsletterSection from "@/features/storefront/components/home/NewsletterSection";
import ProductQuickViewModal from "@/features/storefront/components/home/ProductQuickViewModal";

import { Product } from "@/shared/types";

export default function Home() {
  // Desktop shows the category sidebar by default; phones start with it closed.
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const [isDesktopSidebarOpen, setIsDesktopSidebarOpen] = useState(true);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const isSidebarOpen = isDesktop ? isDesktopSidebarOpen : isMobileSidebarOpen;
  const [selectedCategory, setSelectedCategory] = useState("electronics");
  const [activeNavTab, setActiveNavTab] = useState("Home");

  // Modals & Quick View
  const [isOrdersModalOpen, setIsOrdersModalOpen] = useState(false);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const toggleSidebar = () => {
    if (isDesktop) setIsDesktopSidebarOpen((open) => !open);
    else setIsMobileSidebarOpen((open) => !open);
  };

  const showCategory = (categoryId: string) => {
    setSelectedCategory(categoryId);
    setIsMobileSidebarOpen(false);
    document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
  };

  // Category links (#category-fashion, #categories) filter the product grid.
  const handleCategoryLink = (event: React.MouseEvent) => {
    const link = (event.target as HTMLElement).closest('a[href^="#categor"]');
    if (!link) return;
    event.preventDefault();
    const href = link.getAttribute("href") ?? "";
    showCategory(href.startsWith("#category-") ? href.slice("#category-".length) : "all");
  };

  const handleOpenOrders = () => {
    setActiveNavTab("Track Order");
    setIsOrdersModalOpen(true);
  };

  const handleOpenContact = () => {
    setActiveNavTab("Contact Us");
    setIsContactModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Utility / Announcement TopBar */}
      <TopBar
        onOpenOrders={handleOpenOrders}
        onOpenContact={handleOpenContact}
      />

      {/* Main Navbar */}
      <Navbar />

      {/* Categories Navigation Bar with Live Interactive Responses */}
      <CategoryNav
        isSidebarOpen={isSidebarOpen}
        toggleSidebar={toggleSidebar}
        activeNavTab={activeNavTab}
        onSelectNavTab={setActiveNavTab}
        onOpenOrders={handleOpenOrders}
        onOpenContact={handleOpenContact}
      />

      {/* Main Content Area: Edge-to-Edge 100% Full Width & Viewport-Matched Spacing */}
      <main
        onClickCapture={handleCategoryLink}
        className="flex-1 w-full px-4 sm:px-6 lg:px-8 xl:px-10 py-5 space-y-12 sm:space-y-16">
        {/* 1. Top Hero Row with Sidebar - Matches 100% Screen Height */}
        <section className="flex flex-col lg:flex-row items-stretch gap-6 w-full lg:min-h-[calc(100vh-215px)]">
          {/* Left Category Sidebar */}
          <div
            className={`lg:self-stretch ${isMobileSidebarOpen ? "block" : "hidden"} ${
              isDesktopSidebarOpen ? "lg:block" : "lg:hidden"
            }`}
          >
            <Sidebar
              selectedCategory={selectedCategory}
              onSelectCategory={showCategory}
            />
          </div>

          {/* Right Hero Banner */}
          <div className="flex-1 min-w-0 flex flex-col h-full">
            <Hero />
          </div>
        </section>

        {/* 2. Trust Badges */}
        <TrustBadges />

        {/* 3. Daily Flash Deals Section (Anchored to 'Deals') */}
        <DealsSection />

        {/* 4. Feature Promotional Mid-Page Banner Grid */}
        <PromoBanners />

        {/* 5. Shop by Category Carousel */}
        <ShopByCategory />

        {/* 6. Best Sellers Section (Anchored to 'Best Sellers') */}
        <BestSellers onQuickView={(prod) => setQuickViewProduct(prod)} />

        {/* 7. Official Brand Partners Strip */}
        <BrandPartners />

        {/* 8. Comprehensive Featured Products Catalog with Filters & Sort */}
        <FeaturedProducts
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          onQuickView={(prod) => setQuickViewProduct(prod)}
        />

        {/* 9. Verified Customer Reviews & Community Social Proof */}
        <CustomerReviewsSection />

        {/* 10. VIP Club Newsletter Section */}
        <NewsletterSection />
      </main>

      {/* Footer */}
      <Footer />

      {/* Interactive Modals */}
      <OrdersModal
        isOpen={isOrdersModalOpen}
        onClose={() => {
          setIsOrdersModalOpen(false);
          setActiveNavTab("Home");
        }}
      />

      <ContactModal
        isOpen={isContactModalOpen}
        onClose={() => {
          setIsContactModalOpen(false);
          setActiveNavTab("Home");
        }}
      />

      {/* Global Product Quick View Modal */}
      <ProductQuickViewModal
        key={quickViewProduct?.id ?? "closed"}
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}
