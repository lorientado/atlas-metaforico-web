import { Suspense } from "react";
import { StudentClassPageFromQuery } from "@/features/atlas/app-views";

export default function ClassPage() {
  return (
    <Suspense fallback={null}>
      <StudentClassPageFromQuery />
    </Suspense>
  );
}
