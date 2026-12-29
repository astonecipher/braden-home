import type { DemoState, Project } from "./domain";
const photos = (names: string[]) =>
  names.map((name) => ({
    src: import.meta.env.BASE_URL + "images/" + name + ".jpg",
    label: name.startsWith("deck")
      ? "Deck repair progress"
      : name.startsWith("parking")
        ? "Parking space striping"
        : "Framing work progress",
  }));
const samples: Project[] = [
  {
    id: "deck-restoration",
    title: "Deck board and framing repairs",
    category: "exterior-maintenance",
    city: "Project location not published",
    description:
      "James shared this project on Facebook: damaged deck boards were removed and new decking installed, followed by painting. These photos document the repair process; they do not show the final finish.",
    photos: photos([
      "deck-repair-1",
      "deck-repair-2",
      "deck-before-1",
      "deck-before-2",
      "deck-markings",
    ]),
    published: true,
    featured: true,
    sample: false,
    imageIndex: 1,
  },
  {
    id: "parking-stall-striping",
    title: "Parking space striping",
    category: "commercial",
    city: "Project location not published",
    description:
      "A small parking stall striping project shared by Braden’s on Facebook.",
    photos: photos(["parking-1", "parking-2", "parking-3"]),
    published: true,
    featured: true,
    sample: false,
    imageIndex: 3,
  },
  {
    id: "interior-framing",
    title: "Interior removal and framing",
    category: "general-repairs",
    city: "Project location not published",
    description:
      "Removal and framing work shared by Braden’s on Facebook. Photos show work in progress.",
    photos: photos(["framing-1", "framing-2", "framing-3"]),
    published: true,
    featured: true,
    sample: false,
    imageIndex: 2,
  },
];
export function initialState(): DemoState {
  return {
    version: 1,
    leads: [],
    projects: structuredClone(samples),
    jobs: [],
    documents: [],
  };
}
export interface BusinessRepository {
  load(): DemoState;
  save(state: DemoState): void;
  reset(): DemoState;
}
export const storageKey = "bradens.frontend.demo.v1";
export class LocalBusinessRepository implements BusinessRepository {
  constructor(
    private readonly storage: Pick<
      Storage,
      "getItem" | "setItem" | "removeItem"
    >,
  ) {}
  load(): DemoState {
    try {
      const raw = this.storage.getItem(storageKey);
      if (raw) {
        const data = JSON.parse(raw) as DemoState;
        if (
          data.version === 1 &&
          Array.isArray(data.leads) &&
          Array.isArray(data.projects) &&
          Array.isArray(data.jobs) &&
          Array.isArray(data.documents)
        )
          return data;
      }
    } catch {
      /* A corrupt or unavailable demo store should not prevent loading the site. */
    }
    return initialState();
  }
  save(state: DemoState): void {
    this.storage.setItem(storageKey, JSON.stringify(state));
  }
  reset(): DemoState {
    this.storage.removeItem(storageKey);
    return initialState();
  }
}
