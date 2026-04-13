import { Suspense } from "react";
import { TeacherClassPageFromQuery } from "@/features/atlas/app-views";

export default function TeacherClassPage() {
  return (
    <Suspense fallback={null}>
      <TeacherClassPageFromQuery />
    </Suspense>
  );
}
