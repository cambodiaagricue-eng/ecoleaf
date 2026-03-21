export type Amenity = {
  slug: string;
  img: string;
  title: string;
  desc: string;
  eyebrow: string;
  overview: string;
  highlights: string[];
};

export const amenities: Amenity[] = [
  {
    slug: "sport-center",
    img: "/assets/sport-center.jpg",
    title: "Sport Center",
    desc: "World-class sports facility with fitness, yoga, jacuzzi, massage, and KTV rooms",
    eyebrow: "Wellness & Performance",
    overview:
      "The Sport Center is designed as a daily destination for movement, recovery, and social energy, bringing together premium fitness spaces and restorative leisure amenities inside the Eco Leaf community.",
    highlights: [
      "Dedicated fitness and workout zones",
      "Yoga and recovery-oriented wellness spaces",
      "Jacuzzi, massage, and relaxation facilities",
      "Private entertainment rooms for residents and guests",
    ],
  },
  {
    slug: "sky-pool",
    img: "/assets/sky-pool.jpg",
    title: "Sky Pool",
    desc: "Stunning rooftop pool in Eco Leaf Tower with panoramic community views",
    eyebrow: "Elevated Leisure",
    overview:
      "Set high above the community, the Sky Pool creates a resort-like atmosphere with open views, refined lounge moments, and a more cinematic sense of arrival for residents and visitors.",
    highlights: [
      "Rooftop setting with sweeping skyline views",
      "A premium leisure space inside Eco Leaf Tower",
      "Resort-style atmosphere for day and evening use",
      "Designed to complement luxury tower living",
    ],
  },
  {
    slug: "restaurant",
    img: "/assets/restaurant.jpg",
    title: "Restaurant",
    desc: "Multiple dining venues including restaurants, coffee shops, and a sky bar",
    eyebrow: "Dining & Social Life",
    overview:
      "Eco Leaf's dining collection is curated to support both everyday ease and more polished social occasions, with spaces that bring together food, coffee, conversation, and elevated hospitality.",
    highlights: [
      "Multiple dining concepts within the development",
      "Coffee and casual meeting spaces",
      "Sky bar experience for evening entertaining",
      "A lifestyle-led mix of convenience and ambiance",
    ],
  },
  {
    slug: "canal-sidewalk",
    img: "/assets/canal-walk.jpg",
    title: "Canal Sidewalk",
    desc: "Scenic jogging track alongside a beautiful landscaped canal",
    eyebrow: "Outdoor Lifestyle",
    overview:
      "The Canal Sidewalk brings a calmer rhythm to the master plan, giving residents a landscaped outdoor route for walks, jogging, and moments of quiet within a more connected neighborhood setting.",
    highlights: [
      "Jogging and walking route along the canal edge",
      "Landscaped surroundings with a calmer residential feel",
      "Supports wellness, recreation, and outdoor routines",
      "Adds softness and visual openness to the community plan",
    ],
  },
  {
    slug: "playground",
    img: "/assets/playground.jpg",
    title: "Playground",
    desc: "Safe, modern children's playground within the community grounds",
    eyebrow: "Family Living",
    overview:
      "Created for younger residents and families, the Playground introduces a safe and cheerful recreational zone that supports day-to-day living inside a more complete residential environment.",
    highlights: [
      "Modern outdoor play environment",
      "Family-friendly amenity inside the community",
      "Supports a more complete residential lifestyle",
      "Designed for safety, ease, and everyday enjoyment",
    ],
  },
  {
    slug: "food-center",
    img: "/assets/food-center.jpg",
    title: "Food Center",
    desc: "Open-air food court and dining hub for residents and visitors",
    eyebrow: "Everyday Convenience",
    overview:
      "The Food Center anchors casual dining and daily convenience with an open-air format that feels social, energetic, and highly practical for both residents and guests.",
    highlights: [
      "Open-air dining environment",
      "A casual food hub for everyday convenience",
      "Serves both residents and visitors",
      "Adds energy and walkable lifestyle value to the project",
    ],
  },
];

export function getAmenityBySlug(slug: string) {
  return amenities.find((amenity) => amenity.slug === slug);
}
