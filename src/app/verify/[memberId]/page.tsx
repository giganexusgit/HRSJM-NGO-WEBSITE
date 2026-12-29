import type { Metadata } from "next";
import { verifyMemberPublic } from "@/lib/backendApi";
import MemberVerificationClient from "@/components/verify/MemberVerificationClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Member ID Verification",
  description:
    "Official Human Rights and Social Justice Mission (HRSJM) member ID verification portal.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default async function VerifyMemberPage({
  params,
}: {
  params: Promise<{ memberId: string }>;
}) {
  const { memberId } = await params;
  const decodedId = decodeURIComponent(memberId || "").trim();
  const result = await verifyMemberPublic(decodedId);

  return (
    <MemberVerificationClient
      initialQuery={decodedId}
      initialResult={result}
    />
  );
}
