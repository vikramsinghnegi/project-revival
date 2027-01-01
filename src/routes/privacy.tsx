import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/privacy")({
  beforeLoad: () => {
    throw redirect({ to: "/pages/$slug", params: { slug: "privacy" }, replace: true, statusCode: 301 });
  },
});
