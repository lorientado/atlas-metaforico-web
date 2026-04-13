import { Suspense } from "react";
import { AtlasPageFromQuery } from "@/features/atlas/app-views";

export default function AtlasPage() {
  return (
    <Suspense fallback={null}>
      <AtlasPageFromQuery />
    </Suspense>
  );
}
