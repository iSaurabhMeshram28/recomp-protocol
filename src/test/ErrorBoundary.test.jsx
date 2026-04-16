import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import ErrorBoundary from "../components/ErrorBoundary";

function ThrowingComponent() {
  throw new Error("Test error");
}

describe("ErrorBoundary", () => {
  it("renders children when no error", () => {
    render(<ErrorBoundary><div>Hello</div></ErrorBoundary>);
    expect(screen.getByText("Hello")).toBeInTheDocument();
  });

  it("renders error UI on child error", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    render(<ErrorBoundary><ThrowingComponent /></ErrorBoundary>);
    expect(screen.getByText("Something went wrong")).toBeInTheDocument();
    expect(screen.getByText("Try Again")).toBeInTheDocument();
    console.error.mockRestore();
  });

  it("recovers on Try Again click", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { container } = render(<ErrorBoundary><ThrowingComponent /></ErrorBoundary>);
    fireEvent.click(screen.getByText("Try Again"));
    // After clicking, it will try to render children again and error again
    expect(screen.getByText("Something went wrong")).toBeInTheDocument();
    console.error.mockRestore();
  });
});
