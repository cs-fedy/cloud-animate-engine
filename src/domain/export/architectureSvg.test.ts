import { describe, expect, it } from "vitest";
import {
  addCloudService,
  createArchitectureDocument,
  linkCloudServices
} from "../architecture";
import { generateArchitectureSvg } from "./architectureSvg";

describe("architecture svg export", () => {
  it("renders nodes and edges into an svg document", () => {
    const document = addCloudService(
      addCloudService(createArchitectureDocument("SVG flow"), {
        serviceId: "aws-lambda",
        name: "Lambda",
        provider: "AWS",
        category: "Compute",
        position: { x: 80, y: 90 }
      }),
      {
        serviceId: "aws-s3",
        name: "S3",
        provider: "AWS",
        category: "Storage",
        position: { x: 320, y: 90 }
      }
    );

    const linked = linkCloudServices(document, {
      sourceId: document.nodes[0].id,
      targetId: document.nodes[1].id,
      label: "Stores object"
    });

    const svg = generateArchitectureSvg(linked);

    expect(svg).toContain("<svg");
    expect(svg).toContain("Lambda");
    expect(svg).toContain("S3");
    expect(svg).toContain("Stores object");
  });
});
