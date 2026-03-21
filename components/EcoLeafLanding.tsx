"use client";

import AmenitiesSection from "@/components/AmenitiesSection";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";
import GallerySection from "@/components/GallerySection";
import HeroSection from "@/components/HeroSection";
import LoadingScreen from "@/components/LoadingScreen";
import MasterPlanSection from "@/components/MasterPlanSection";
import Navbar from "@/components/Navbar";
import PresentationSection from "@/components/PresentationSection";
import ResidencesSection from "@/components/ResidencesSection";
import SideContactPopover from "@/components/SideContactPopover";
import TopInvestorBanner from "@/components/TopInvestorBanner";

export default function EcoLeafLanding() {
  return (
    <LoadingScreen>
      <TopInvestorBanner />
      <Navbar />
      <SideContactPopover />
      <HeroSection />
      <ResidencesSection />
      <AmenitiesSection />
      <MasterPlanSection />
      <PresentationSection />
      <GallerySection />
      <ContactSection />
      <Footer />
    </LoadingScreen>
  );
}
