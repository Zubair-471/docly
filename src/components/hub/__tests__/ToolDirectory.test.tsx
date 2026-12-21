import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { ToolDirectory } from "@/components/hub/ToolDirectory";

afterEach(() => {
  cleanup();
});

describe("ToolDirectory", () => {
  it("groups tools by task and filters cleanly via search", async () => {
    const user = userEvent.setup();
    render(<ToolDirectory />);

    // Photos & ID opens by default so primary tools are scannable immediately
    expect(
      screen.getByText("Passport, CNIC & Visa Photo Maker"),
    ).toBeInTheDocument();

    // Switch to Money & Pakistan group
    await user.click(
      screen.getByRole("button", { name: /Money & Pakistan/i }),
    );
    expect(
      screen.queryByText("Passport, CNIC & Visa Photo Maker"),
    ).not.toBeInTheDocument();
    expect(
      screen.getByText("Pakistan Electricity Bill Estimator"),
    ).toBeInTheDocument();

    // Search filters directly across all 5 task groups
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
