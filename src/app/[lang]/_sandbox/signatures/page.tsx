import type { Metadata } from "next";
import { Frame } from "@/components/ui/Frame";
import { frameInset } from "@/components/ui/frame-styles";
import { PageHeader } from "@/components/ui/PageHeader";
import { getI18n } from "@/i18n/server";
import { SignatureLab } from "./SignatureLab";

// Parked design sandbox (a private `_sandbox` folder, so not routed). Kept for reference.
// It is plain static HTML plus a small client island, so it prerenders like any page.
// Delete this folder once a variant is chosen.
export const metadata: Metadata = {
  title: "Signatures (sandbox)",
  robots: { index: false, follow: false },
};

export default async function SignatureSandbox() {
  const { profile } = await getI18n();
  return (
    <Frame>
      <PageHeader title="Signatures">
        Temporary sandbox. Pick a variant, size and colour; hover a card or press Replay to watch it being drawn.
      </PageHeader>
      <div className={`py-12 ${frameInset}`}>
        <SignatureLab heading={profile.home.title} />
      </div>
    </Frame>
  );
}
