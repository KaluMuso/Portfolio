import type { Metadata } from "next";

// /projects/page.tsx is a client component, so its metadata lives here.
export const metadata: Metadata = {
  title: "Projects & Case Studies",
  description:
    "Case studies from Vergeo Group: Convergeo marketplace, ZedApply, e-commerce stores and n8n automations built in Lusaka, Zambia.",
  alternates: { canonical: "/projects" },
};

export default function ProjectsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
