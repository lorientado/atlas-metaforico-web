import { Suspense } from "react";
import { ChallengePageFromQuery } from "@/features/atlas/app-views";

export default function ChallengePage() {
  return (
    <Suspense fallback={null}>
      <ChallengePageFromQuery />
    </Suspense>
  );
}
