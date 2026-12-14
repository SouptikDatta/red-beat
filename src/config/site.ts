/**
 * Everything a client would want to change lives here: brand copy, contact
 * details, opening hours, membership plans, trainers and member stories.
 *
 * Plans, trainers and stories below are SAMPLE CONTENT for the demo.
 */
import trainerMarcus from '@/assets/images/trainer-marcus.webp';
import trainerLuke from '@/assets/images/trainer-luke.webp';
import trainerAna from '@/assets/images/trainer-ana.webp';
import trainerSofia from '@/assets/images/trainer-sofia.webp';
import story1 from '@/assets/images/testimonial-1.webp';
import story2 from '@/assets/images/testimonial-2.webp';
import story3 from '@/assets/images/testimonial-3.webp';

export const site = {
  name: 'RED BEAT',
  tagline: 'Train with purpose. Feel the beat.',
  description:
    'Premium training, a 1,300+ exercise library and smart plans that help you get stronger, move better and stay consistent.',
  hours: '05:30–23:00',
  city: 'Kolkata',
  address: '12 Park Street, Kolkata 700016',
  phone: '+91 98300 00000',
  email: 'hello@redbeat.fit',
  currency: '₹',
  author: { name: 'Souptik Datta', url: 'https://github.com/SouptikDatta' },
  socials: [
    { label: 'Instagram', href: 'https://instagram.com', icon: 'instagram' },
    { label: 'YouTube', href: 'https://youtube.com', icon: 'youtube' },
    { label: 'X', href: 'https://x.com', icon: 'x' },
    { label: 'Facebook', href: 'https://facebook.com', icon: 'facebook' },
  ],
  marquee: [
    'Build strength',
    'Stay active',
    'Find balance',
    'Keep moving',
    'Feel the beat',
    'Move better',
  ],
} as const;

export interface Plan {
  name: string;
  price: number;
  period: string;
  blurb: string;
  features: string[];
  featured?: boolean;
}

export const plans: Plan[] = [
  {
    name: 'Starter',
    price: 1499,
    period: 'month',
    blurb: 'Everything you need to build the habit.',
    features: [
      'Full gym floor access',
      'Exercise library & muscle map',
      '1 assessment session',
      'Locker & showers',
    ],
  },
  {
    name: 'Pro',
    price: 2999,
    period: 'month',
    blurb: 'Coaching and plans that adapt as you progress.',
    features: [
      'Everything in Starter',
      'Personal weekly plan',
      '4 group classes / week',
      'Monthly body composition scan',
      'Priority booking',
    ],
    featured: true,
  },
  {
    name: 'Elite',
    price: 5999,
    period: 'month',
    blurb: 'One-to-one coaching for serious goals.',
    features: [
      'Everything in Pro',
      '8 PT sessions / month',
      'Nutrition guidance',
      'Recovery zone access',
      'Guest passes ×2',
    ],
  },
];

export interface Trainer {
  name: string;
  role: string;
  focus: string[];
  image: string;
}

export const trainers: Trainer[] = [
  {
    name: 'Marcus Vale',
    role: 'Head of Strength',
    focus: ['Powerlifting', 'Hypertrophy'],
    image: trainerMarcus,
  },
  {
    name: 'Sofia Reyes',
    role: 'Conditioning Coach',
    focus: ['Boxing', 'HIIT'],
    image: trainerSofia,
  },
  {
    name: 'Luke Hansen',
    role: 'Performance Coach',
    focus: ['Mobility', 'Athletic'],
    image: trainerLuke,
  },
  { name: 'Ana Kowal', role: 'Movement Specialist', focus: ['Pilates', 'Core'], image: trainerAna },
];

export interface Story {
  quote: string;
  name: string;
  role: string;
  image: string;
  stat: string;
}

export const stories: Story[] = [
  {
    quote:
      'I quit chasing motivation. Now I just show up. The weekly plan tells me exactly what to do, and the videos fix my form before bad habits stick.',
    name: 'Arjun M.',
    role: 'Member since 2024',
    image: story1,
    stat: '+40 kg deadlift',
  },
  {
    quote:
      'The muscle map changed how I train. I finally understand why each exercise is in my routine, and my shoulders have never felt better.',
    name: 'Daniel K.',
    role: 'Strength member',
    image: story2,
    stat: '5 days / week',
  },
  {
    quote:
      'Boxing conditioning twice a week and a simple strength plan. I’m fitter at 34 than I was at 24. The coaches here genuinely care.',
    name: 'Priya S.',
    role: 'Conditioning member',
    image: story3,
    stat: '−9 kg in 6 months',
  },
];
