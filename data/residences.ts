export type Residence = {
  slug: string;
  img: string;
  title: string;
  tag: string;
  zone: string;
  eyebrow: string;
  desc: string;
  overview: string;
  beds: string;
  area: string;
  highlights: string[];
};

export const residences: Residence[] = [
  {
    slug: "king-villa",
    img: "/assets/king-villa.jpg",
    title: "King Villa",
    tag: "Signature Villa",
    zone: "Landed Collection",
    eyebrow: "Grand Landmark Living",
    desc:
      "A statement residence designed for buyers who want larger proportions, private outdoor living, and a stronger sense of arrival.",
    overview:
      "King Villa is conceived as the most commanding residential expression within Eco Leaf, balancing architectural presence with a calmer family rhythm. Generous footprints, polished facades, and landscaped surroundings create the kind of address that feels both prestigious and enduring.",
    beds: "5",
    area: "17.5m x 21m",
    highlights: [
      "Expansive family layout with a private-garden feel",
      "Large-format footprint for formal and informal living",
      "Positioned for privacy inside the master-planned estate",
      "Luxury character suited to long-term wealth preservation",
    ],
  },
  {
    slug: "eco-leaf-tower",
    img: "/assets/eco-tower.jpg",
    title: "Eco Leaf Tower",
    tag: "Vertical Collection",
    zone: "Skyline Address",
    eyebrow: "Elevated Urban Prestige",
    desc:
      "A high-rise lifestyle offering skyline views, premium amenities, and a more global investment profile within Eco Leaf.",
    overview:
      "Eco Leaf Tower introduces a more cosmopolitan side of the development with hotel-inspired arrival moments, sky-level leisure, and a flexible ownership format suited to both lifestyle buyers and yield-focused investors. It is designed to bring luxury tower living into a broader master-planned community.",
    beds: "1-3",
    area: "Tower Suites",
    highlights: [
      "Condominium ownership with a refined urban-luxury character",
      "Access to elevated leisure amenities including sky-level experiences",
      "Designed to appeal to premium tenants and global buyers",
      "A strong fit for both end-use living and investment positioning",
    ],
  },
  {
    slug: "queen-a-villa",
    img: "/assets/hero-bg.jpg",
    title: "Queen A Villa",
    tag: "Family Villa",
    zone: "Garden District",
    eyebrow: "Balanced Family Sophistication",
    desc:
      "A more approachable landed residence shaped for elegance, comfort, and an easier day-to-day luxury lifestyle.",
    overview:
      "Queen A Villa is tailored for buyers who want the warmth of a landed home with polished proportions and a more practical family layout. It brings together architectural clarity, comfortable room planning, and the lifestyle value of living inside a complete community setting.",
    beds: "4",
    area: "12m x 12m",
    highlights: [
      "Elegant proportions with a practical multi-room layout",
      "Well-suited to owner-occupiers and family-focused buyers",
      "Part of a coordinated master-planned residential environment",
      "A refined middle ground between grandeur and efficiency",
    ],
  },
];

export function getResidenceBySlug(slug: string) {
  return residences.find((residence) => residence.slug === slug);
}
