export async function SiteFooter() {
  "use cache";

  return (
    <footer className="border-t border-black/[.08] dark:border-white/[.145]">
      <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-6 text-sm text-zinc-500">
        <span>Whole in One</span>
        <span>© {new Date().getFullYear()}</span>
      </div>
    </footer>
  );
}
