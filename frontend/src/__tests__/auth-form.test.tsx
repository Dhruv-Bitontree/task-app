import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { AuthForm } from "@/components/auth-form";

vi.mock("@/lib/auth-context", () => ({
  useAuth: () => ({
    login: vi.fn(),
    register: vi.fn(),
  }),
}));

describe("AuthForm", () => {
  it("renders login form by default", () => {
    render(<AuthForm />);
    expect(screen.getByText("Welcome back")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("you@example.com")).toBeInTheDocument();
  });

  it("switches to register form", () => {
    render(<AuthForm />);
    const signUpButtons = screen.getAllByText("Sign up");
    fireEvent.click(signUpButtons[0]);
    expect(screen.getAllByText("Create account").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByPlaceholderText("Your name")).toBeInTheDocument();
  });

  it("switches back to login form", () => {
    render(<AuthForm />);
    const signUpButtons = screen.getAllByText("Sign up");
    fireEvent.click(signUpButtons[0]);
    const signInButtons = screen.getAllByText("Sign in");
    fireEvent.click(signInButtons[signInButtons.length - 1]);
    expect(screen.getByText("Welcome back")).toBeInTheDocument();
  });

  it("renders email and password fields", () => {
    render(<AuthForm />);
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
  });
});
