import { render, screen } from "@testing-library/react";
import App from "../frontend-app/src/App";

describe("App Authentication UI Switching", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test("login screen shown initially", () => {
    render(<App />);
    expect(screen.getByText(/login/i)).toBeInTheDocument();
  });

  test("if token exists — logout button is shown", () => {
    // 🔥 Set token BEFORE rendering the App
    localStorage.setItem("token", "test-token");

    render(<App />);

    expect(screen.getByText(/logout/i)).toBeInTheDocument();
  });
});
