import { describe, expect, it } from "vitest";
import { totals, validateLead } from "../src/domain";
import {
  LocalBusinessRepository,
  storageKey,
  initialState,
} from "../src/repository";
import { categories, areas, slug } from "../src/catalog";
describe("document calculations", () => {
  it("rounds line totals, clamps discounts, and applies tax after discount", () => {
    expect(
      totals(
        [
          { id: "one", description: "Labor", quantity: 3, rate: 50.25 },
          { id: "two", description: "Material", quantity: 2, rate: 10.1 },
        ],
        10,
        9.25,
      ),
    ).toEqual({ subtotal: 170.95, discount: 10, tax: 14.89, total: 175.84 });
  });
  it("does not generate negative or non-finite totals", () =>
    expect(
      totals(
        [
          { id: "a", description: "item", quantity: 1, rate: -2 },
          { id: "b", description: "item", quantity: Infinity, rate: 4 },
        ],
        90,
        Infinity,
      ).total,
    ).toBe(0));
  it("caps discount at subtotal", () =>
    expect(
      totals([{ id: "a", description: "item", quantity: 1, rate: 10 }], 99, 10),
    ).toEqual({ subtotal: 10, discount: 10, tax: 0, total: 0 }));
});
describe("leads", () => {
  it("rejects missing required details", () =>
    expect(
      validateLead({
        name: "",
        email: "bad",
        phone: "",
        city: "",
        services: [],
        description: "",
      }),
    ).toHaveLength(6));
  it("accepts a valid fictional request", () =>
    expect(
      validateLead({
        name: "Jane Demo",
        email: "jane@example.com",
        phone: "555-123-4567",
        city: "Knoxville",
        services: ["commercial"],
        description: "Demo work",
      }),
    ).toEqual([]));
});
describe("catalog and storage", () => {
  it("has distinct service ids and all requested areas", () => {
    expect(new Set(categories.map((c) => c.id)).size).toBe(8);
    expect(areas.map(slug)).toContain("strawberry-plains");
    expect(areas.length).toBe(8);
  });
  it("seeds verified Facebook projects, creates isolated states", () => {
    const a = initialState();
    a.projects.pop();
    expect(initialState().projects.length).toBe(3);
    expect(
      initialState().projects.every((p) => p.photos.length > 0 && !p.sample),
    ).toBe(true);
  });
  it("saves and resets mock state and tolerates corrupt JSON", () => {
    const memory = new Map<string, string>();
    const repo = new LocalBusinessRepository({
      getItem: (k) => memory.get(k) ?? null,
      setItem: (k, v) => {
        memory.set(k, v);
      },
      removeItem: (k) => {
        memory.delete(k);
      },
    });
    const state = repo.load();
    state.projects[0].title = "Updated test";
    repo.save(state);
    expect(repo.load().projects[0].title).toBe("Updated test");
    repo.reset();
    expect(repo.load().projects[0].title).not.toBe("Updated test");
    memory.set(storageKey, "{invalid");
    expect(repo.load().projects.length).toBe(3);
  });
});
