import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { EnquiryForm } from "@/components/forms/enquiry-form";

function fill() {
  fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Ada Example" } });
  fireEvent.change(screen.getByLabelText("Email"), { target: { value: "ada@example.com" } });
  fireEvent.change(screen.getByLabelText("Service interest"), { target: { value: "agentic-ai" } });
  fireEvent.change(screen.getByLabelText(/Project description/), { target: { value: "We answer every enquiry by hand and lose track of follow-up." } });
  fireEvent.click(screen.getByRole("checkbox"));
}

function submit() {
  fireEvent.click(screen.getByRole("button", { name: "Send enquiry" }));
}

afterEach(() => window.history.replaceState(null, "", "/"));

describe("EnquiryForm", () => {
  it("has the approved fields and nothing else", () => {
    render(<EnquiryForm />);
    for (const label of ["Name", "Email", /^Organization/, "Service interest", /Project description/, /^Current tools/, /^Timeline/, /WhatsApp or phone/]) {
      expect(screen.getByLabelText(label)).toBeInTheDocument();
    }
    expect(screen.queryByLabelText(/budget/i)).not.toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/newsletter|budget/i);
  });

  it("states that the acknowledgement is not marketing consent and links to the notice", () => {
    render(<EnquiryForm />);
    expect(document.body.textContent).toContain("does not sign me up for marketing");
    expect(screen.getByRole("link", { name: "privacy notice" })).toHaveAttribute("href", "/legal#privacy");
  });

  it("preselects a valid interest from the URL and ignores an invalid one", () => {
    window.history.replaceState(null, "", "/contact?interest=custom-build");
    const { unmount } = render(<EnquiryForm />);
    expect(screen.getByLabelText("Service interest")).toHaveValue("custom-build");
    unmount();
    window.history.replaceState(null, "", "/contact?interest=evil");
    render(<EnquiryForm />);
    expect(screen.getByLabelText("Service interest")).toHaveValue("");
  });

  it("shows errors and sends nothing for an empty form", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    render(<EnquiryForm />);
    submit();
    expect(await screen.findByRole("alert")).toHaveTextContent(/Please check/);
    expect(screen.getByLabelText("Name")).toHaveAttribute("aria-invalid", "true");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("posts to the one enquiry endpoint and shows success", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ ok: true, message: "Thank you." }), { status: 201 }));
    vi.stubGlobal("fetch", fetchMock);
    render(<EnquiryForm />);
    fill();
    submit();
    expect(await screen.findByRole("status")).toHaveTextContent("Thank you.");
    const [url] = fetchMock.mock.calls[0] as unknown as [string];
    expect(url).toBe("/api/enquiry");
  });

  it("shows the server's fallback message on failure and keeps the form", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ ok: false, message: "Please email rayneops.hq@gmail.com directly." }), { status: 503 })));
    render(<EnquiryForm />);
    fill();
    submit();
    expect(await screen.findByRole("alert")).toHaveTextContent("rayneops.hq@gmail.com");
    expect(screen.getByRole("button", { name: "Send enquiry" })).toBeEnabled();
  });

  it("never reports success on a network failure", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new Error("offline"))));
    render(<EnquiryForm />);
    fill();
    submit();
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("could not reach the server"));
    expect(screen.queryByText("Enquiry sent")).not.toBeInTheDocument();
  });
});
