import { describe, expect, it, afterEach } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { PdfEditorTool } from "../PdfEditorTool";
import { PdfCompressorTool } from "../PdfCompressorTool";
import { DocumentConverterTool } from "../DocumentConverterTool";
import { CnicPrintTool } from "../CnicPrintTool";
import { SignatureMakerTool } from "../SignatureMakerTool";
import { WatermarkQrTool } from "../WatermarkQrTool";

afterEach(() => {
  cleanup();
});

describe("Expanded document tool UIs & upload security", () => {
  it("PdfEditorTool and PdfCompressorTool block spoofed PDF files", async () => {
    const fakePdf = new File(["<html>bad</html>"], "spoof.pdf", {
      type: "application/pdf",
    });

    const { container: edContainer } = render(<PdfEditorTool />);
    const edInput = edContainer.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(edInput, { target: { files: [fakePdf] } });
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/%PDF-/i);
    });
    cleanup();

    const { container: cmpContainer } = render(<PdfCompressorTool />);
    const cmpInput = cmpContainer.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(cmpInput, { target: { files: [fakePdf] } });
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/%PDF-/i);
    });
  });

  it("DocumentConverterTool switches all 5 converter tabs cleanly", () => {
    render(<DocumentConverterTool />);

    expect(
      screen.getByText(/Convert PDF to Editable Word/i),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /PDF to JPG \/ PNG/i }));
    expect(
      screen.getByText(/Export Every PDF Page to JPG or PNG/i),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /Word \(\.docx\) to PDF/i }));
    expect(
      screen.getByText(/Convert Word \(\.docx\) to PDF, HTML, or Plain Text/i),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /Text \/ Notes to PDF/i }));
    expect(
      screen.getByLabelText(/Paste Application, Cover Letter/i),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /JPG ↔ PNG ↔ WebP/i }));
    expect(
      screen.getByText(/Batch Convert Photos/i),
    ).toBeInTheDocument();
  });

  it("CnicPrintTool, SignatureMakerTool, and WatermarkQrTool block SVG uploads", async () => {
    const badSvg = new File(['<svg xmlns="http://www.w3.org/2000/svg"/>'], "bad.svg", {
      type: "image/svg+xml",
    });

    const { container: cnicCont } = render(<CnicPrintTool />);
    const cnicInput = cnicCont.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(cnicInput, { target: { files: [badSvg] } });
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/SVG files are blocked/i);
    });
    cleanup();

    const { container: sigCont } = render(<SignatureMakerTool />);
    const sigInput = sigCont.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(sigInput, { target: { files: [badSvg] } });
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/SVG files are blocked/i);
    });
    cleanup();

    const { container: wmCont } = render(<WatermarkQrTool />);
    const wmInput = wmCont.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(wmInput, { target: { files: [badSvg] } });
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/SVG files are blocked/i);
    });
  });
});
