import type { Category } from "@/types";

/** Categories taken from the original prototype (categories.html + dashboard seed). */
export const categories: Category[] = [
  {
    id: 1,
    name: "Sofas",
    slug: "sofas",
    description: "Comfortable sofas and sectionals for living rooms.",
    parentId: "",
    status: "published",
    image: "/photos/embed/photos9.jpg"
  },
  {
    id: 2,
    name: "Chairs",
    slug: "chairs",
    description: "Accent chairs, lounge chairs, and seating.",
    parentId: "",
    status: "published",
    image: "/photos/embed/photos2.webp"
  },
  {
    id: 3,
    name: "Beds",
    slug: "beds",
    description: "King and queen size beds with premium finishes.",
    parentId: "",
    status: "published",
    image: "/photos/embed/photos3.webp"
  },
  {
    id: 4,
    name: "Tables",
    slug: "tables",
    description: "Dining tables, coffee tables, and side tables.",
    parentId: "",
    status: "published",
    image: "/photos/embed/photos4.jpg"
  },
  {
    id: 5,
    name: "Wardrobes",
    slug: "wardrobes",
    description: "Spacious wardrobes and storage units.",
    parentId: "",
    status: "published",
    image: "/photos/embed/photos5.webp"
  },
  {
    id: 6,
    name: "Dining",
    slug: "dining",
    description: "Complete dining room collections.",
    parentId: "",
    status: "published",
    image: "/photos/embed/photos12.jpg"
  }
];

export function getCategoryByName(name: string): Category | undefined {
  return categories.find((category) => category.name.toLowerCase() === name.toLowerCase());
}
