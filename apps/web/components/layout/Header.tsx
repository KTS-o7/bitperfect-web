"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, AudioLines } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { UserMenu } from "@/components/auth/UserMenu";

interface HeaderProps {
  children?: ReactNode;
  showBack?: boolean;
}

export function Header({ children, showBack = false }: HeaderProps) {
  const router = useRouter();

  return (
    <header className="sticky top-0 z-30 border-b border-foreground/8 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        {showBack ? (
          <button
            onClick={() => router.back()}
            className="group flex shrink-0 items-center gap-2 rounded-full px-3 py-2 text-sm text-muted-foreground transition-colors duration-200 hover:bg-foreground/5 hover:text-foreground"
          >
            <ArrowLeft className="h-5 w-5 transition-transform duration-200 group-hover:-translate-x-0.5" />
            <span className="hidden sm:inline">Back</span>
          </button>
        ) : (
          <Link href="/" className="flex shrink-0 items-center gap-2.5 lg:hidden">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand text-background">
              <AudioLines className="h-4 w-4" />
            </span>
          </Link>
        )}

        <div className="flex flex-1 items-center justify-center">{children}</div>

        <div className="flex shrink-0 items-center gap-2">
          <UserMenu />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
