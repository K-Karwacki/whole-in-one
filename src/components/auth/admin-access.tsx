import { Suspense, type ReactNode } from "react";

import { requireAdmin } from "@/server/auth/session";

async function AdminContent({ children }: { children: ReactNode }) {
  await requireAdmin();
  return children;
}

export function AdminAccess({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <p role="status" className="px-6 py-12 text-center text-sm text-zinc-500">
          Checking access...
        </p>
      }
    >
      <AdminContent>{children}</AdminContent>
    </Suspense>
  );
}
