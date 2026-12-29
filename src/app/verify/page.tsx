import type { Metadata } from "next";
import MemberVerificationClient from "@/components/verify/MemberVerificationClient";

export const metadata: Metadata = {
  title: "Verify Member ID",
  description:
    "Verify the authenticity and active status of an official Human Rights and Social Justice Mission (HRSJM) member ID card.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function VerifyIndexPage() {
  return <MemberVerificationClient />;
}
