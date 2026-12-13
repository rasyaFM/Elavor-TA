import {
  HomeCategoryPromo,
  HomeFeaturedPackages,
  HomeGallery,
  HomeHero,
  HomeIntro,
  HomeMarquee,
  HomeRoleCta,
  HomeSpotlight,
  HomeSteps,
  HomeWhy,
} from "@/components/module/home";

// Halaman hanya menyusun komponen. Logika & tampilan ada di components/module/home/*
export default function HomePage() {
  return (
    <div className="space-y-16 pb-8 sm:space-y-24">
      <HomeHero />
      <HomeIntro />
      <HomeCategoryPromo />
      <HomeMarquee />
      <HomeFeaturedPackages />
      <HomeWhy />
      <HomeSpotlight />
      <HomeSteps />
      <HomeGallery />
      <HomeRoleCta />
    </div>
  );
}
