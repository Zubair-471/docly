import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { ToolDirectory } from "@/components/hub/ToolDirectory";

afterEach(() => {
  cleanup();
});

describe("ToolDirectory", () => {
  it("opens category dropdowns on click and filters by search query", async () => {
    const user = userEvent.setup();
    render(<ToolDirectory />);

    // Initially clean: only category triggers are shown, not all 17 cards
    expect(
      screen.queryByText("Passport, CNIC & Visa Photo Maker"),
    ).not.toBeInTheDocument();

    // Open Photo, ID & Career dropdown
    await user.click(
      screen.getByRole("button", { name: /Photo, ID & Career/i }),
    );
    expect(
      screen.getByText("Passport, CNIC & Visa Photo Maker"),
    ).toBeInTheDocument();

    // Switch to Pakistan Finance dropdown
    await user.click(
      screen.getByRole("button", { name: /Pakistan Finance & Study/i }),
    );
    expect(
      screen.queryByText("Passport, CNIC & Visa Photo Maker"),
    ).not.toBeInTheDocument();
    expect(
      screen.getByText("Pakistan Electricity Bill Estimator"),
    ).toBeInTheDocument();

    // Search filters directly across all categories
    const search = screen.getByRole("searchbox", { name: /search tools/i });
    await user.type(search, "50kb");
    expect(
      screen.getByText("Exact-KB Image Compressor & Resizer"),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("Pakistan Electricity Bill Estimator"),
    ).not.toBeInTheDocument();
  });
});
