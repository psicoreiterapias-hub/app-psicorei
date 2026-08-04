import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../../../providers";
import { expectNoA11yViolations } from "../../../test/a11y-utils";
import { Button } from "./Button";

function renderButton(ui: React.ReactElement) {
  return render(
    <DesignSystemProvider theme={{ audience: "patient", density: "comfortable" }}>
      {ui}
    </DesignSystemProvider>
  );
}

describe("Button accessibility", () => {
  it("has no axe violations in default state", async () => {
    const { container } = renderButton(<Button>Continuar</Button>);
    await expectNoA11yViolations(container);
  });

  it("has no axe violations when loading", async () => {
    const { container } = renderButton(
      <Button loading aria-label="Guardando">
        Guardar
      </Button>
    );
    await expectNoA11yViolations(container);
  });

  it("exposes aria-busy when loading", () => {
    renderButton(<Button loading>Guardar</Button>);
    expect(screen.getByRole("button")).toHaveAttribute("aria-busy", "true");
  });

  it("supports keyboard activation", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    renderButton(<Button onClick={onClick}>Continuar</Button>);
    const button = screen.getByRole("button", { name: "Continuar" });
    button.focus();
    await user.keyboard("{Enter}");
    expect(onClick).toHaveBeenCalledOnce();
  });
});
