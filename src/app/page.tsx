import { Hero } from "@/components/sections/Hero";
import { FeaturedProjects } from "@/components/sections/FeaturedProjects";
import { Founder } from "@/components/sections/Founder";
import { Services } from "@/components/sections/Services";
import { TrustBar } from "@/components/sections/TrustBar";
import { WaitlistCTA } from "@/components/sections/WaitlistCTA";

export default function Home() {
  return (
    <>
      <Hero />
      <TrustBar />
      <FeaturedProjects />
      <Services />
      <Founder />
      <WaitlistCTA />
    </>
  );
}
