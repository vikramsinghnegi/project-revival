import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from "@tanstack/react-router";
import { afterEach, it, expect, vi } from "vitest";
import { SiteLayout, usesOwnerLayout } from "@/components/site/SiteLayout";

vi.mock("@/components/site/Header", () => ({ Header: () => <header>Public navigation</header> }));
vi.mock("@/components/site/Footer", () => ({ Footer: () => <footer>Public footer</footer> }));
vi.mock("@/components/site/PublicCmsExtras", () => ({
  PublicCmsExtras: () => <div>Public widgets</div>,
}));
vi.mock("lenis", () => ({
  default: class {
    destroy() {}
  },
}));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function setup(path: string) {
  const history = createMemoryHistory({ initialEntries: [path] });
  const root = createRootRoute({
    component: () => (
      <SiteLayout>
        <Outlet />
      </SiteLayout>
    ),
  });
  const home = createRoute({
    getParentRoute: () => root,
    path: "/",
    component: () => <div>Home page</div>,
  });
  const auth = createRoute({
    getParentRoute: () => root,
    path: "auth",
    component: () => <div>Sign in</div>,
  });
  const gate = createRoute({ getParentRoute: () => root, id: "_authenticated", component: Outlet });
  const admin = createRoute({
    getParentRoute: () => gate,
    path: "admin",
    component: () => <div>Dashboard</div>,
  });
  const router = createRouter({
    history,
    routeTree: root.addChildren([home, auth, gate.addChildren([admin])]),
  });
  render(<RouterProvider router={router} />);
  return router;
}
function checkPrivate() {
  expect(screen.getByRole("main")).toHaveClass("aarvana-owner-page");
  expect(screen.queryByText(/^Public /)).toBeNull();
  expect(
    document.querySelector(".aarvana-motion,.aarvana-scroll-ruler,.aarvana-cursor"),
  ).toBeNull();
  expect(document.documentElement).not.toHaveAttribute("data-aarvana-motion");
}
it("uses the matched route even for a masked URL and ignores public slug names", () => {
  expect(usesOwnerLayout("/preview", [{ routeId: "/_authenticated/admin" }])).toBe(true);
  expect(usesOwnerLayout("/preview", [{ routeId: "/auth" }])).toBe(true);
  expect(usesOwnerLayout("/ADMIN/", [])).toBe(true);
  expect(usesOwnerLayout("/admin/settings", [])).toBe(true);
  expect(usesOwnerLayout("/pages/admin", [{ routeId: "/pages/$slug" }])).toBe(false);
  expect(usesOwnerLayout("/author", [])).toBe(false);
});
it.each([
  ["/admin", "Dashboard"],
  ["/admin/", "Dashboard"],
  ["/auth", "Sign in"],
])("isolates direct loads of %s", async (path, title) => {
  setup(path);
  await screen.findByText(title);
  checkPrivate();
});
it("unmounts public motion and widgets on login and restores them on return", async () => {
  const original = window.matchMedia("all");
  vi.stubGlobal("matchMedia", (query: string) => ({
    ...original,
    matches: query.includes("pointer: fine"),
  }));
  const router = setup("/");
  await screen.findByText("Home page");
  await waitFor(() => expect(document.documentElement).toHaveAttribute("data-aarvana-motion"));
  await act(async () => {
    await router.navigate({ to: "/auth" });
  });
  await screen.findByText("Sign in");
  checkPrivate();
  await act(async () => {
    await router.navigate({ to: "/admin", replace: true });
  });
  await screen.findByText("Dashboard");
  checkPrivate();
  act(() => router.history.back());
  await screen.findByText("Home page");
  expect(screen.getAllByText(/^Public /)).toHaveLength(3);
  expect(screen.getByTestId("scroll-progress")).toBeInTheDocument();
  act(() => router.history.forward());
  await screen.findByText("Dashboard");
  checkPrivate();
});
