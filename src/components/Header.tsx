import Link from "next/link";
import { Bell, Mail, User } from "lucide-react";

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-3 sm:h-16 sm:px-6">
        <Link href="/" className="flex items-center gap-2 sm:gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-base font-bold text-white sm:h-9 sm:w-9 sm:text-lg">
            F
          </span>
          <span className="text-lg font-bold tracking-tight text-gray-900 sm:text-xl">
            Marketplace
          </span>
        </Link>

        <div className="flex items-center gap-1 text-gray-700">
          <button
            type="button"
            aria-label="Messages"
            className="rounded-full p-2.5 transition hover:bg-gray-100"
          >
            <Mail size={20} />
          </button>
          <button
            type="button"
            aria-label="Notifications"
            className="rounded-full p-2.5 transition hover:bg-gray-100"
          >
            <Bell size={20} />
          </button>
          <button
            type="button"
            aria-label="Account"
            className="rounded-full p-2.5 transition hover:bg-gray-100"
          >
            <User size={20} />
          </button>
        </div>
      </div>
    </header>
  );
}