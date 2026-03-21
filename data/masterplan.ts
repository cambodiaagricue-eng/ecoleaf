export type MasterPlanZone = {
  slug: string;
  label: string;
  zone: string;
  x: string;
  y: string;
  image: string;
  eyebrow: string;
  desc: string;
  overview: string;
  highlights: string[];
};

export const masterPlanZones: MasterPlanZone[] = [
  {
    slug: "main-gate",
    label: "Main Gate",
    zone: "A",
    x: "18%",
    y: "48%",
    image: "/assets/main-gate.jpg",
    eyebrow: "Arrival Experience",
    desc: "Grand entrance sequence with iconic branding and a prestige-first impression.",
    overview:
      "The Main Gate is designed as a ceremonial entry moment that sets the tone for the entire development. Formal landscaping, memorable frontage, and a stronger architectural identity help establish Eco Leaf as a luxury address from the very first approach.",
    highlights: [
      "Statement arrival moment for residents and visitors",
      "Strengthens project identity and curb appeal",
      "Creates a more secure and premium sense of entry",
      "Frames the development with a polished first impression",
    ],
  },
  {
    slug: "sale-gallery-office",
    label: "Sale Gallery & Office",
    zone: "B",
    x: "14%",
    y: "58%",
    image: "/assets/sale-gallery.jpg",
    eyebrow: "Sales & Hospitality",
    desc: "A refined client-facing space for presentation, consultation, and deal flow.",
    overview:
      "The Sale Gallery & Office acts as the development's commercial front room, welcoming prospective buyers into a more curated and trust-building environment. It is designed to support viewing, consultation, and confident decision-making in a polished setting.",
    highlights: [
      "Dedicated environment for buyer presentations and walkthroughs",
      "Professional setting for consultations and documentation",
      "Supports a stronger branded sales journey",
      "Helps reinforce confidence during the purchase process",
    ],
  },
  {
    slug: "multi-function-area",
    label: "Multi Function Area",
    zone: "C",
    x: "20%",
    y: "38%",
    image: "/assets/food-center.jpg",
    eyebrow: "Community Flex Space",
    desc: "A flexible zone for events, gatherings, and resident-focused programming.",
    overview:
      "The Multi Function Area gives Eco Leaf an adaptable social heart, providing a venue for events, seasonal activations, private gatherings, and community programming. It adds softness, energy, and more day-to-day usability to the broader master plan.",
    highlights: [
      "Supports events, gatherings, and community activation",
      "Adds flexibility to the lifestyle programming of the estate",
      "Useful for both private and larger communal functions",
      "Contributes to a more connected neighborhood atmosphere",
    ],
  },
  {
    slug: "restaurant-zone",
    label: "Restaurant Zone",
    zone: "D",
    x: "35%",
    y: "22%",
    image: "/assets/restaurant.jpg",
    eyebrow: "Dining Destination",
    desc: "A hospitality-led zone that brings everyday convenience and evening social life together.",
    overview:
      "The Restaurant Zone is planned as an active lifestyle anchor that gives residents and guests an easy dining destination inside the community. It supports both casual routines and more polished social moments, adding practical value and a stronger sense of place.",
    highlights: [
      "Convenient in-community dining and social meeting point",
      "Improves lifestyle quality and walkability",
      "Adds hospitality energy to the residential setting",
      "Strengthens the all-in-one destination quality of Eco Leaf",
    ],
  },
  {
    slug: "eco-leaf-tower-zone",
    label: "Eco Leaf Tower",
    zone: "E",
    x: "48%",
    y: "15%",
    image: "/assets/eco-tower.jpg",
    eyebrow: "Vertical Landmark",
    desc: "A signature mixed-use tower component with hospitality and investment appeal.",
    overview:
      "The Eco Leaf Tower zone introduces vertical density and a more internationally familiar real-estate product to the master plan. With hospitality-inspired amenities and stronger skyline presence, it broadens the project's appeal across end-users, investors, and premium tenants.",
    highlights: [
      "Landmark visual anchor within the project plan",
      "Combines lifestyle appeal with stronger investor relevance",
      "Supports premium rental positioning and branded living",
      "Adds a modern urban counterpoint to the villa collection",
    ],
  },
  {
    slug: "sport-center-zone",
    label: "Sport Center",
    zone: "F",
    x: "72%",
    y: "50%",
    image: "/assets/sport-center.jpg",
    eyebrow: "Wellness Anchor",
    desc: "A full-service activity and recovery destination built into the community fabric.",
    overview:
      "The Sport Center zone reinforces the project's premium-lifestyle promise with an integrated wellness destination for exercise, recovery, and social routines. It helps make Eco Leaf feel more complete, more livable, and more competitive against aspirational developments in the region.",
    highlights: [
      "Supports health, recreation, and day-to-day resident value",
      "Creates a stronger wellness identity for the development",
      "Adds convenience without leaving the community",
      "Improves long-term owner and tenant appeal",
    ],
  },
];

export function getMasterPlanZoneBySlug(slug: string) {
  return masterPlanZones.find((zone) => zone.slug === slug);
}
