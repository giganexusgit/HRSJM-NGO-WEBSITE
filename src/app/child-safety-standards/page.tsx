import type { Metadata } from "next";
import ChildSafetyStandardsPage from "@/components/child-safety-standards/ChildSafetyStandardsPage";

export const metadata: Metadata = {
  title: "Child Safety Standards | Human Rights & Social Justice Mission",
  description:
    "Human Rights & Social Justice Mission (HRSJM) Child Safety Standards and zero-tolerance policy against CSAM and CSAE across our mobile and web platforms.",
  alternates: {
    canonical: "/child-safety-standards",
  },
};

export default function ChildSafetyStandardsRoute() {
  return <ChildSafetyStandardsPage />;
}
