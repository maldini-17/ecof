import React from 'react';
import Navbar from '@/components/Navbar';
import HeroSection from '@/components/HeroSection';
import dynamic from 'next/dynamic';

const ProcessSection = dynamic(() => import('@/components/ProcessSection'));
const BeanSection = dynamic(() => import('@/components/BeanSection'));
const BrewingCurveSection = dynamic(() => import('@/components/BrewingCurveSection'));
const ReviewSection = dynamic(() => import('@/components/ReviewSection'));
const Footer = dynamic(() => import('@/components/Footer'));

export default function PerfectLandingPage() {
  return (
    <main className="bg-black min-h-screen font-sans text-white selection:bg-[#d4a373] selection:text-black">
      <Navbar />
      <HeroSection />
      <ProcessSection />
      <BeanSection />
      <BrewingCurveSection />
      <ReviewSection />
      <Footer />
    </main>
  );
}