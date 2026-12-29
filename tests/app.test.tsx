// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { StoreProvider } from "../src/store";
import App from "../src/App";
import { LocalBusinessRepository } from "../src/repository";
const start = (
  route: string,
  repo = new LocalBusinessRepository(window.localStorage),
) =>
  render(
    <MemoryRouter initialEntries={[route]}>
      <StoreProvider repository={repo}>
        <App />
      </StoreProvider>
    </MemoryRouter>,
  );
beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal("scrollTo", vi.fn());
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
describe("interactive frontend", () => {
  it("validates and saves fictional estimates, then updates lead status", () => {
    start("/estimate?service=commercial");
    fireEvent.click(
      screen.getByRole("button", { name: "Save demo estimate request" }),
    );
    expect(screen.getByText("Enter your name.")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Full name *"), {
      target: { value: "Jane Demo" },
    });
    fireEvent.change(screen.getByLabelText("Email *"), {
      target: { value: "jane@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Phone *"), {
      target: { value: "5551234567" },
    });
    fireEvent.change(screen.getByLabelText("City or ZIP code *"), {
      target: { value: "Knoxville" },
    });
    fireEvent.change(screen.getByLabelText("Project description *"), {
      target: { value: "Example stripe request" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: "Save demo estimate request" }),
    );
    expect(
      screen.getByRole("heading", { name: "Demo request saved." }),
    ).toBeTruthy();
    fireEvent.click(screen.getByRole("link", { name: "View demo leads" }));
    expect(screen.getByText("Jane Demo", { exact: true })).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Status for Jane Demo"), {
      target: { value: "Quoted" },
    });
    expect(
      new LocalBusinessRepository(localStorage).load().leads[0].status,
    ).toBe("Quoted");
  });
  it("edits and unpublishes a real project", () => {
    start("/admin/projects");
    fireEvent.click(
      screen.getAllByRole("button", { name: "Edit" })[0],
    );
    const dialog = screen.getByRole("dialog");
    fireEvent.change(within(dialog).getByLabelText("Title"), {
      target: { value: "Updated deck" },
    });
    fireEvent.click(within(dialog).getByLabelText("Published"));
    fireEvent.click(
      within(dialog).getByRole("button", { name: "Save project" }),
    );
    const project = new LocalBusinessRepository(localStorage).load()
      .projects[0];
    expect(project.title).toBe("Updated deck");
    expect(project.published).toBe(false);
  });
  it("builds a document with correct totals", () => {
    start("/admin/estimates");
    fireEvent.click(screen.getByRole("button", { name: "New estimate" }));
    const dlg = screen.getByRole("dialog");
    for (const [name, value] of [
      ["Customer", "Demo Test"],
      ["Description 1", "Labor"],
      ["Qty", "3"],
      ["Rate ($)", "120"],
      ["Discount ($)", "10"],
      ["Tax (%)", "10"],
    ])
      fireEvent.change(within(dlg).getByLabelText(name, { exact: true }), {
        target: { value },
      });
    expect(within(dlg).getByText("$385.00", { exact: true })).toBeTruthy();
    fireEvent.click(within(dlg).getByRole("button", { name: "Save estimate" }));
    expect(
      new LocalBusinessRepository(localStorage).load().documents[0].customer,
    ).toBe("Demo Test");
  });
  it("filters services", () => {
    start("/services");
    fireEvent.change(screen.getByRole("textbox", { name: "Search services" }), {
      target: { value: "gutter cleaning" },
    });
    expect(
      screen.getByRole("heading", { name: "Exterior Home Maintenance" }),
    ).toBeTruthy();
    expect(
      screen.queryByRole("heading", { name: "Interior Painting" }),
    ).toBeNull();
  });
});
