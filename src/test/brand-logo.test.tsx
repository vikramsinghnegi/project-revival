import { describe, expect, it } from "vitest";
import { render, fireEvent, screen } from "@testing-library/react";
import { BrandLogo, logoHeight } from "@/components/site/BrandLogo";
import { initialCms, mergeCms } from "@/lib/cms";

describe("brand logos", () => {
  it("retains original stored logo settings while supplying new defaults", () => {
    const brand = mergeCms([{ key: "brand", data: { logo: "https://example.com/logo.png" } }]).brand;
    expect(brand.logo).toBe("https://example.com/logo.png");
    expect(brand.footerLogoIvory).toBe(false);
    expect(brand.emblem).toBe(initialCms.brand.emblem);
  });
  it("clamps invalid dimensions", () => {
    expect(logoHeight(500, 48, 28, 60)).toBe(60);
    expect(logoHeight(0, 48, 28, 60)).toBe(28);
    expect(logoHeight(undefined, 48, 28, 60)).toBe(48);
  });
  it("uses contain sizing and falls back on a failed uploaded logo", () => {
    render(<BrandLogo src="https://example.com/new.png" fallback="/original.png" alt="Aarvana" height={48} maxWidth={100} />);
    const img = screen.getByRole("img", { name: "Aarvana" });
    expect(img.getAttribute("src")).toBe("https://example.com/new.png");
    expect(img.style.objectFit).toBe("contain");
    fireEvent.error(img);
    expect(img.getAttribute("src")).toBe("/original.png");
    fireEvent.error(img);
    expect(screen.getByText("Aarvana")).toBeTruthy();
  });
});
