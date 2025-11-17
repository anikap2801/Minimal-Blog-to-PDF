import { render, screen } from "@testing-library/react";
import Signup from "../frontend-app/src/Signup";

describe("Signup Component", () => {
  test("renders signup fields correctly", () => {
    render(<Signup onSignupComplete={() => {}} />);
    expect(screen.getByPlaceholderText(/choose username/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/choose password/i)).toBeInTheDocument();
  });

  test("shows switch to login link", () => {
    render(<Signup onSignupComplete={() => {}} />);
    expect(screen.getByText(/already have an account/i)).toBeInTheDocument();
  });
});
