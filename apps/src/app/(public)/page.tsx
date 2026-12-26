import Header from "@/components/public/Header.jsx";
import Footer from "@/components/public/Footer.jsx";
import DyxersoftLanding from "@/components/public/DyxersoftLanding.jsx";

import { getPublicCarousel } from "@/server/modules/carousel/carousel.service";
import { carouselDefaults, publicCarousel } from "@/lib/carousel/content";

export default async function PublicHomePage() {
  const slides = await getPublicCarousel().catch(error => {
    console.error("Home carousel unavailable", error);
    return publicCarousel(carouselDefaults);
  });
  return (
    <>
      <Header />
      <DyxersoftLanding carouselSlides={slides} />
      <Footer />
    </>
  );
}
