import Link from "next/link";
import { ArrowLeft, FolderKanban } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--br-bg)] px-4 text-center text-[var(--br-text)]">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--br-border)] bg-[var(--br-accent-soft)] text-[var(--br-accent)]">
        <FolderKanban className="h-6 w-6" />
      </div>
      <h1 className="text-2xl font-bold">Page Not Found</h1>
      <p className="mt-2 max-w-md text-sm text-[var(--br-text-secondary)]">
        This route does not exist inside the BriefReady Developer Interface.
      </p>
      <Button asChild className="mt-6">
        <Link href="/dashboard">
          <ArrowLeft className="h-4 w-4" />
          <span>Return to Overview</span>
        </Link>
      </Button>
    </div>
  );
}
