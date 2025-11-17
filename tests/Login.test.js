// tests/Login.test.js

import { render, screen, fireEvent } from "@testing-library/react";
import Login from "../frontend-app/src/Login";

describe("Login Component UI Tests", () => {
  test("renders username + password fields", () => {
    render(<Login />);

    expect(
      screen.getByPlaceholderText(/email or username/i)
    ).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText(/password/i)
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /login/i })).toBeInTheDocument();
  });

  test("blocks login when fields empty", () => {
    const onLoginSuccess = jest.fn();
    render(<Login onLoginSuccess={onLoginSuccess} />);

    // Click Login with empty fields
    fireEvent.click(screen.getByRole("button", { name: /login/i }));

    // We stay on the login screen…
    expect(
      screen.getByPlaceholderText(/email or username/i)
    ).toBeInTheDocument();

    // …and no successful login callback is fired
    expect(onLoginSuccess).not.toHaveBeenCalled();
  });
});
