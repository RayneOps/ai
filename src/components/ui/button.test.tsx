import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Button } from "./button";

describe("Button", () => {
  it("renders a native button when no href is given", () => {
    render(<Button>Click me</Button>);
    const button = screen.getByRole("button", { name: "Click me" });
    expect(button.tagName).toBe("BUTTON");
  });

  it("renders a link when href is given", () => {
    render(<Button href="/contact">Work With Us</Button>);
    const link = screen.getByRole("link", { name: "Work With Us" });
    expect(link).toHaveAttribute("href", "/contact");
  });

  it("opens external links in a new tab with rel=noopener", () => {
    render(
      <Button href="https://example.com" external>
        External
      </Button>,
    );
    const link = screen.getByRole("link", { name: "External" });
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("respects the disabled state on a native button", () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Disabled
      </Button>,
    );
    expect(screen.getByRole("button", { name: "Disabled" })).toBeDisabled();
  });
});
