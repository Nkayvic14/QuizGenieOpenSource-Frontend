import React from "react";
import Header from "../ui/Header";
import Hero from "./Hero";
import Features from "./Features";
import CTA from "./CTA";
import Footer from "../ui/Footer";

const HomePage = () => {
  return (
    <div className="min-h-screen bg-gray-50 w-full">
      <Header />
      <Hero />
      <Features />
      <CTA />
      <Footer />
    </div>
  );
};

export default HomePage;
