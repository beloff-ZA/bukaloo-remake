import { createFileRoute } from "@tanstack/react-router";
import { Souk } from "@/components/Souk";

export const Route = createFileRoute("/souk")({
  head: () => ({
    meta: [
      { title: "Bu-ka Souk" },
      { name: "description", content: "Retail and bulk ordering portal for Bu-ka confectionery." },
      { property: "og:title", content: "Bu-ka Souk" },
      { property: "og:description", content: "Retail and bulk ordering portal for Bu-ka confectionery." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: "Bu-ka Souk" },
      { name: "twitter:description", content: "Retail and bulk ordering portal for Bu-ka confectionery." },
    ],
  }),
  component: SoukPage,
});

function SoukPage() {
  return <Souk />;
}
