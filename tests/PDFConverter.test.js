import { render, screen, fireEvent } from "@testing-library/react";
import PDFConverter from "../frontend-app/src/components/PDFConverter";

describe("PDFConverter - Basic UI Tests", () => {
  test("requires URL before starting conversion", () => {
    render(<PDFConverter />);
    fireEvent.click(screen.getByText(/fast text pdf/i));
    expect(screen.getByText(/valid blog url/i)).toBeInTheDocument();
  });

  test("loader displays when processing", () => {
    render(<PDFConverter />);
    fireEvent.change(screen.getByPlaceholderText(/paste/i), {
      target: { value: "https://example.com" },
    });
    fireEvent.click(screen.getByText(/fast text pdf/i));
    expect(screen.getByText(/%/)).toBeInTheDocument();
  });
});
