import {
  describe,
  it,
  expect,
  vi,
} from "vitest";

import {
  render,
  screen,
} from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import { Button } from "@/components/ui/button";

describe("WorkSphere Button component", () => {
  it("renders the button correctly", () => {
    render(
      <Button>
        Create task
      </Button>
    );

    expect(
      screen.getByRole("button", {
        name: "Create task",
      })
    ).toBeInTheDocument();
  });

  it("handles user click events", async () => {
    const user = userEvent.setup();

    const handleClick = vi.fn();

    render(
      <Button onClick={handleClick}>
        Create task
      </Button>
    );

    await user.click(
      screen.getByRole("button", {
        name: "Create task",
      })
    );

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("prevents interaction with disabled buttons", async () => {
    const user = userEvent.setup();

    const handleClick = vi.fn();

    render(
      <Button
        disabled
        onClick={handleClick}
      >
        Saving
      </Button>
    );

    const button = screen.getByRole("button", {
      name: "Saving",
    });

    expect(button).toBeDisabled();

    await user.click(button);

    expect(handleClick).not.toHaveBeenCalled();
  });
});