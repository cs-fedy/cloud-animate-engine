import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { CloudServiceTemplate } from "../../domain/architecture";
import { PalettePanel } from "./PalettePanel";

const services: CloudServiceTemplate[] = [
  {
    serviceId: "aws-lambda",
    name: "Lambda",
    provider: "AWS",
    category: "Compute",
    accent: "#ff9900",
    iconPath: "/lambda.svg"
  },
  {
    serviceId: "aws-s3",
    name: "S3 Bucket",
    provider: "AWS",
    category: "Storage",
    accent: "#ff9900",
    iconPath: "/s3.svg"
  },
  {
    serviceId: "azure-functions",
    name: "Functions",
    provider: "Azure",
    category: "Compute",
    accent: "#0078d4",
    iconPath: "/functions.svg"
  }
];

describe("PalettePanel", () => {
  it("filters indexed services by provider", () => {
    render(
      <PalettePanel
        services={services}
        templates={[]}
        onApplyTemplate={vi.fn()}
      />
    );

    expect(screen.getByText("AWS (2)")).toBeInTheDocument();
    expect(screen.getByText("Azure (1)")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Azure (1)" }));

    expect(screen.getByText("Functions")).toBeInTheDocument();
    expect(screen.queryByText("Lambda")).not.toBeInTheDocument();
    expect(screen.getByText("1 indexed service shown")).toBeInTheDocument();
  });
});
