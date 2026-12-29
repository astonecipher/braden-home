export const contact = {
  name: "Braden’s Painting & Home Maintenance",
  phone: "(417) 230-5678",
  phoneHref: "tel:+14172305678",
  email: "JamesBraden.pm@gmail.com",
  facebook: "https://www.facebook.com/jamesbraden2020/",
  location: "Knoxville, TN & surrounding areas",
};
export type ServiceCategory = {
  id: string;
  name: string;
  intro: string;
  items: string[];
  photo: number;
  icon: string;
};
export const categories: ServiceCategory[] = [
  {
    id: "interior-painting",
    name: "Interior Painting",
    intro: "Give your rooms a fresh finish, from prep work to the final coat.",
    items: [
      "Walls and ceilings",
      "Trim, doors and baseboards",
      "Cabinet painting",
      "Drywall repair and preparation",
      "Paint touch-ups",
      "Color consultation",
    ],
    photo: 0,
    icon: "paint",
  },
  {
    id: "exterior-painting",
    name: "Exterior Painting",
    intro: "Refresh exterior surfaces and protect your home's curb appeal.",
    items: [
      "Siding",
      "Exterior trim and doors",
      "Garage doors",
      "Decks and fences",
      "Pressure washing",
    ],
    photo: 1,
    icon: "home",
  },
  {
    id: "specialty-finishes",
    name: "Specialty & Custom Finishes",
    intro: "Make the details stand out with thoughtfully finished surfaces.",
    items: [
      "Accent and feature walls",
      "Cabinet refinishing",
      "Popcorn ceiling removal (subject to assessment)",
      "Staining and varnishing",
    ],
    photo: 2,
    icon: "brush",
  },
  {
    id: "interior-maintenance",
    name: "Interior Home Maintenance",
    intro:
      "Practical repairs and improvements to keep the inside of your home in shape.",
    items: [
      "Drywall repairs and patching",
      "Trim and baseboard repairs",
      "Door installation and adjustments",
      "Cabinet and hardware repairs",
      "Caulking and sealing",
      "Flooring repairs and installation",
      "Backsplash installation",
      "Light fixture replacement and ceiling fan installation (subject to scope)",
    ],
    photo: 2,
    icon: "wrench",
  },
  {
    id: "exterior-maintenance",
    name: "Exterior Home Maintenance",
    intro: "Care for the surfaces and structures that face the elements.",
    items: [
      "Deck staining and sealing",
      "Fence repairs and staining",
      "Pressure washing",
      "Gutter cleaning",
      "Siding repairs",
      "Exterior trim repairs",
      "Mailbox installation",
      "Minor wood rot repairs",
      "Exterior caulking",
    ],
    photo: 1,
    icon: "hammer",
  },
  {
    id: "general-repairs",
    name: "General Repairs & Improvements",
    intro: "Cross those small, important jobs off your list.",
    items: [
      "Shelving installation",
      "TV mounting",
      "Furniture assembly",
      "Lock and hardware replacement",
      "Window and screen repairs",
      "Small carpentry projects",
      "Fixture replacement",
      "Minor plumbing (subject to scope)",
      "Electrical outlet and switch replacement (subject to scope)",
      "General household repairs",
      "Punch-list repairs",
      "Move-in and move-out repairs",
    ],
    photo: 2,
    icon: "tools",
  },
  {
    id: "property-maintenance",
    name: "Property Maintenance",
    intro: "Help keep rental properties ready for tenants and everyday use.",
    items: [
      "Rental property upkeep",
      "Preventative maintenance",
      "Property maintenance assessments",
      "Tenant turnover repairs",
      "Small remodeling projects",
      "General handyman services",
    ],
    photo: 0,
    icon: "building",
  },
  {
    id: "commercial",
    name: "Commercial Services",
    intro: "Keep your business looking professional, inside and out.",
    items: [
      "Parking lot striping",
      "Existing line repainting",
      "Commercial interior and exterior painting",
      "Commercial property maintenance",
    ],
    photo: 3,
    icon: "parking",
  },
];
export const areas = [
  "Knoxville",
  "Sevierville",
  "Maryville",
  "Seymour",
  "Powell",
  "Halls",
  "Strawberry Plains",
  "Jefferson City",
];
export const slug = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
export const asset = (name: string) =>
  import.meta.env.BASE_URL + "images/" + name;
