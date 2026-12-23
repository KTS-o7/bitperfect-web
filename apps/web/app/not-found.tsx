import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-background px-6 text-foreground">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-brand">
        404
      </p>
      <h1 className="text-3xl font-bold tracking-tight">Page not found</h1>
      <p className="max-w-sm text-center text-sm text-muted-foreground">
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <Link
        href="/"
        className="rounded-full bg-foreground px-6 py-2.5 text-sm font-semibold text-background transition-transform duration-200 hover:scale-105"
      >
        Go home
      </Link>
    </div>
  );
}
