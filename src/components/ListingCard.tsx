"use client";

import Link from "next/link";
import { Listing } from "@/lib/types";
import { formatPrice } from "@/lib/utils";
import { timeAgo } from "@/lib/time";

export default function ListingCard({ listing }: { listing: Listing }) {
  return (
    <Link
      href={`/item/${listing.id}`}
      className="group block overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition hover:shadow-md"
    >
      <div className="pt-3">
        <div className="aspect-square overflow-hidden bg-gray-100">
          {listing.image_url ? (
            <img
              src={listing.image_url}
              alt={listing.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-gray-400">
              No image
            </div>
          )}
        </div>
      </div>

      <div className="px-3 pb-4 pt-3 sm:px-4 sm:pb-5 sm:pt-4">
        <p className="text-base font-bold text-gray-900 sm:text-lg">
          {formatPrice(Number(listing.price))}
        </p>

        <h3 className="mt-0.5 line-clamp-2 text-sm text-gray-700">
          {listing.title}
        </h3>

        <p className="mt-2 text-xs text-gray-500">
          Listed {timeAgo(listing.created_at)}
        </p>

        <p className="mt-0.5 truncate text-xs text-gray-500">
          {listing.location || "Location not specified"}
        </p>
      </div>
    </Link>
  );
}