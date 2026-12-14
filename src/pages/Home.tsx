import { BodyParts } from '@/components/home/BodyParts';
import { Gear } from '@/components/home/Gear';
import { Hero } from '@/components/home/Hero';
import { Membership } from '@/components/home/Membership';
import { MuscleTeaser } from '@/components/home/MuscleTeaser';
import { PlannerCta } from '@/components/home/PlannerCta';
import { Purpose } from '@/components/home/Purpose';
import { Testimonials } from '@/components/home/Testimonials';
import { Trainers } from '@/components/home/Trainers';
import { Marquee } from '@/components/ui/Marquee';
import { site } from '@/config/site';
import { usePageTitle } from '@/hooks/usePageTitle';

export default function Home() {
  usePageTitle();
  return (
    <>
      <Hero />
      <Marquee words={site.marquee} />
      <Purpose />
      <BodyParts />
      <MuscleTeaser />
      <Gear />
      <PlannerCta />
      <Membership />
      <Trainers />
      <Testimonials />
    </>
  );
}
