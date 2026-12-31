import { QueryClient } from "@tanstack/react-query";
import { expect, it, vi } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { getRegionalSettings, newDevelopment } from "@/lib/home-growth";
import { initialCms } from "@/lib/cms";
import { cmsQuery } from "@/lib/cms.functions";
import { Route } from "@/routes/pages.$slug";

vi.mock("@/components/site/RegionalDevelopments", () => ({
  RegionalDevelopments: ({ settings }: { settings: { title: string } }) => (
    <div data-testid="developments">{settings.title}</div>
  ),
}));
// The banner heading is rendered by the route itself, from the loader snapshot.
vi.mock("@/hooks/use-cms", () => ({
  useCms: () => initialCms,
  useCopy: () => (_key: string, original: string) => original,
  usePhoto:
    () =>
    <T,>(image: T) =>
      image,
}));
const slug = "regional-developments";
const region = {
  ...getRegionalSettings([]),
  title: "Regional test heading",
  regionalHero: { desktop: "/d.jpg", mobile: "/m.jpg", position: "right", alt: "Road view" },
  developments: [
    {
      ...newDevelopment(),
      visible: true,
      title: "Road",
      summary: "Route update",
      location: "Dehradun",
      source: "https://example.org/road",
    },
  ],
};
const load = Route.options.loader as (args: {
  context: { queryClient: QueryClient };
  params: { slug: string };
}) => Promise<unknown>;
it("renders the published snapshot even when the browser CMS hook has only defaults", async () => {
  const queryClient = new QueryClient();
  queryClient.setQueryData(cmsQuery.queryKey, { ...initialCms, homeBlocks: [region] });
  const snapshot = await load({ context: { queryClient }, params: { slug } });
  expect(snapshot).toMatchObject({ regional: { title: region.title }, page: null });
  vi.spyOn(Route, "useParams").mockReturnValue({ slug });
  vi.spyOn(Route, "useLoaderData").mockReturnValue(snapshot);
  const Page = Route.options.component!;
  render(<Page />);
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(region.title);
  const image = screen.getByAltText("Road view");
  expect(image).toHaveAttribute("src", "/d.jpg");
  expect(image).toHaveStyle({ objectPosition: "right" });
  expect(image.closest("picture")?.querySelector("source")).toHaveAttribute("srcset", "/m.jpg");
  expect(image.closest("section")).toHaveAttribute("data-scroll-label", "Growth & Connectivity");
  expect(screen.getByTestId("developments")).toHaveTextContent(region.title);
  cleanup();
  vi.restoreAllMocks();
  queryClient.clear();
});
it("does not resurrect an unpublished regional page", async () => {
  const queryClient = new QueryClient();
  queryClient.setQueryData(cmsQuery.queryKey, {
    ...initialCms,
    homeBlocks: [{ ...region, visible: false }],
  });
  await expect(load({ context: { queryClient }, params: { slug } })).rejects.toMatchObject({
    isNotFound: true,
  });
  queryClient.clear();
});
