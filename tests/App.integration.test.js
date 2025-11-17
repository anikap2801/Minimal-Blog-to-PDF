// tests/App.integration.test.js

import { render, screen, fireEvent } from "@testing-library/react";
import App from "../frontend-app/src/App";
import api from "../frontend-app/src/api";

jest.mock("../frontend-app/src/api", () => ({
  post: jest.fn(() => Promise.resolve({ data: { token: "mock-token" } })),
}));

describe("Full Login Flow Integration Test", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test("logs in and shows Aurora page", async () => {
    render(<App />);

    fireEvent.change(screen.getByPlaceholderText(/username/i), {
      target: { value: "demo" },
    });
    fireEvent.change(screen.getByPlaceholderText(/password/i), {
      target: { value: "demo" },
    });

    fireEvent.click(screen.getByRole("button", { name: /login/i }));

    expect(await screen.findByText(/logout/i)).toBeInTheDocument();
    expect(localStorage.getItem("token")).toBe("mock-token");
  });
});
