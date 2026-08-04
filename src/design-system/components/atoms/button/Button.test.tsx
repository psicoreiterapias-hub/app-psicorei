import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { DesignSystemProvider } from "../../../providers";
import { Button } from "./Button";

describe("Button", () => {
  it("renders label", () => {
    render(
      <DesignSystemProvider>
        <Button>Continuar</Button>
      </DesignSystemProvider>
    );
    expect(screen.getByRole("button", { name: "Continuar" })).toBeInTheDocument();
  });
});
