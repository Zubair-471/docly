import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { ToolDirectory } from "@/components/hub/ToolDirectory";

afterEach(() => {
  cleanup();
});

describe("ToolDirectory", () => {
  it("renders all 6 tools and filters by category and search query", async () => {
    const user = userEvent.setup();
    render(<ToolDirectory />);

    expect(
      screen.getByText("Passport, CNIC & Visa Photo Maker"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Pakistan Salary & Freelancer Tax Calculator"),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: /pakistan finance/i }));
    expect(
      screen.queryByText("Passport, CNIC & Visa Photo Maker"),
    ).not.toBeInTheDocument();
    expect(
      screen.getByText("Pakistan Electricity Bill Estimator"),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: /all tools/i }));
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
