import { describe, expect, it, afterEach } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { PassportPhotoTool } from "../PassportPhotoTool";
import { ImageCompressorTool } from "../ImageCompressorTool";
import { PdfToolkit } from "../PdfToolkit";
import { AdSlot } from "@/components/ads/AdSlot";

afterEach(() => {
  cleanup();
});

describe("Media tools upload security", () => {
  it("PassportPhotoTool blocks SVG uploads and surfaces an accessible alert", async () => {
    const { container } = render(<PassportPhotoTool />);
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    expect(input).not.toBeNull();

    const svgFile = new File(['<svg xmlns="http://www.w3.org/2000/svg"/>'], "bad.svg", {
      type: "image/svg+xml",
    });

    fireEvent.change(input, { target: { files: [svgFile] } });

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/SVG files are blocked/i);
    });
  });

  it("ImageCompressorTool blocks spoofed non-image bytes via drag-and-drop", async () => {
    render(<ImageCompressorTool />);
    const dropText = screen.getByText(/Select Photo or Scanned Document/i);
    const dropCard = dropText.closest("div.rounded-xl") as HTMLElement;

    const fakeImage = new File(["not really a jpeg"], "fake.jpg", {
      type: "image/jpeg",
    });

    fireEvent.drop(dropCard, {
      dataTransfer: { files: [fakeImage] },
    });

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/signature mismatch/i);
    });
  });

  it("PdfToolkit validates image uploads and rejects spoofed PDFs across tabs", async () => {
    const { container } = render(<PdfToolkit />);

    const imgInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    const fakeImg = new File(["plain text"], "doc.png", { type: "image/png" });
    fireEvent.change(imgInput, { target: { files: [fakeImg] } });

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/signature mismatch/i);
    });

    fireEvent.click(screen.getByRole("tab", { name: /Merge PDFs/i }));
    const mergeInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    const fakePdf = new File(["<html>not a pdf</html>"], "cv.pdf", {
      type: "application/pdf",
    });
    fireEvent.change(mergeInput, { target: { files: [fakePdf] } });

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/%PDF-/i);
    });

    fireEvent.click(screen.getByRole("tab", { name: /Split \/ Extract Pages/i }));
    const extractInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(extractInput, { target: { files: [fakePdf] } });

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/%PDF-/i);
    });
  });
});

describe("AdSlot security guard", () => {
  it("renders nothing when publisher client ID is absent or invalid", () => {
    const { container } = render(<AdSlot slotId="1234567890" />);
    expect(container.firstChild).toBeNull();
  });
});
