
"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  MapPin,
  Mail,
  MessageCircle,
  Loader2,
  Store,
  CalendarDays,
  Send,
} from "lucide-react";

import { supabase } from "@/lib/supabase";
import { Listing } from "@/lib/types";
import { formatPrice } from "@/lib/utils";

function ListingDetailContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const listingId = params.id;

  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [buyerEmail, setBuyerEmail] = useState("");
  const [message, setMessage] = useState("");

  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState("");
  const [messageError, setMessageError] = useState("");

  // Fetch listing detail
  useEffect(() => {
    async function fetchListing() {
      setLoading(true);
      setError("");

      const { data, error: fetchError } = await supabase
        .from("listings")
        .select("*")
        .eq("id", listingId)
        .single();

      if (fetchError) {
        setError(fetchError.message);
        setListing(null);
      } else {
        setListing(data as Listing);
      }

      setLoading(false);
    }

    if (listingId) {
      fetchListing();
    }
  }, [listingId]);

  // Send message to seller
  async function handleSendMessage(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setMessageError("");
    setSuccess("");

    if (!listing) return;

    const trimmedEmail = buyerEmail.trim().toLowerCase();
    const trimmedMessage = message.trim();

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(trimmedEmail)) {
      setMessageError("Please enter a valid email address.");
      return;
    }

    if (trimmedMessage.length < 5) {
      setMessageError("Message must be at least 5 characters long.");
      return;
    }

    if (trimmedMessage.length > 2000) {
      setMessageError("Message cannot exceed 2000 characters.");
      return;
    }

    setSending(true);

    try {
      // Save message to Supabase
      const { error: insertError } = await supabase
        .from("messages")
        .insert({
          id: crypto.randomUUID(),
          listing_id: listing.id,
          buyer_email: trimmedEmail,
          seller_email: listing.seller_email,
          message: trimmedMessage,
        });

      if (insertError) {
        throw new Error(insertError.message);
      }

      // Optional email notification.
      // If the notification API isn't ready, the message
      // will still be saved successfully in Supabase.
      try {
        await fetch("/api/notify-seller", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            listingTitle: listing.title,
            listingId: listing.id,
            sellerEmail: listing.seller_email,
            buyerEmail: trimmedEmail,
            message: trimmedMessage,
          }),
        });
      } catch {
        // Ignore email notification failure.
      }

      setSuccess(
        "Your message has been sent to the seller successfully!"
      );
      setBuyerEmail("");
      setMessage("");
    } catch (err) {
      setMessageError(
        err instanceof Error
          ? err.message
          : "Failed to send your message. Please try again."
      );
    } finally {
      setSending(false);
    }
  }

  // Loading state
  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-3 text-gray-500">
          <Loader2 size={32} className="animate-spin text-blue-600" />
          <p>Loading listing...</p>
        </div>
      </main>
    );
  }

  // Error / listing not found
  if (error || !listing) {
    return (
      <main className="min-h-screen bg-gray-50 px-4 py-16">
        <div className="mx-auto max-w-lg rounded-2xl border border-gray-200 bg-white p-8 text-center">
          <Store size={40} className="mx-auto text-gray-400" />

          <h1 className="mt-4 text-xl font-bold text-gray-900">
            Listing not found
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            This item may have been removed or is no longer available.
          </p>

          {error && (
            <p className="mt-3 text-xs text-red-500">{error}</p>
          )}

          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <ArrowLeft size={16} />
            Back to Marketplace
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 text-gray-900">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Store size={22} />
            </div>

            <span className="text-xl font-bold tracking-tight">
              Mini<span className="text-blue-600">Market</span>
            </span>
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Back button */}
        <button
          onClick={() => router.back()}
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-blue-600"
        >
          <ArrowLeft size={18} />
          Back
        </button>

        {/* Detail layout */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-8">
          {/* Product information */}
          <div className="space-y-6 lg:col-span-2">
            {/* Image */}
            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
              <div className="aspect-square max-h-[650px] bg-gray-100 sm:aspect-[4/3]">
                {listing.image_url ? (
                  <img
                    src={listing.image_url}
                    alt={listing.title}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-gray-400">
                    <Store size={64} />
                  </div>
                )}
              </div>
            </div>

            {/* Description */}
            <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-7">
              <h2 className="text-lg font-bold text-gray-900">
                Description
              </h2>

              <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-gray-600">
                {listing.description || "No description provided."}
              </p>
            </div>

            {/* Listing details */}
            <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-7">
              <h2 className="text-lg font-bold text-gray-900">
                Listing Information
              </h2>

              <div className="mt-5 space-y-4">
                <div className="flex items-start gap-3">
                  <Store size={18} className="mt-0.5 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">Category</p>
                    <p className="mt-1 text-sm font-medium text-gray-800">
                      {listing.category}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin size={18} className="mt-0.5 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">Location</p>
                    <p className="mt-1 text-sm font-medium text-gray-800">
                      {listing.location || "Not specified"}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CalendarDays size={18} className="mt-0.5 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500">Listed on</p>
                    <p className="mt-1 text-sm font-medium text-gray-800">
                      {new Date(listing.created_at).toLocaleDateString(
                        "en-US",
                        {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        }
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">
            {/* Price & seller */}
            <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
              <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                {listing.category}
              </span>

              <h1 className="mt-4 text-2xl font-bold leading-tight sm:text-3xl">
                {listing.title}
              </h1>

              <p className="mt-3 text-3xl font-extrabold text-blue-600">
                {formatPrice(Number(listing.price))}
              </p>

              <div className="my-5 border-t border-gray-100" />

              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100">
                  <Store size={18} className="text-gray-500" />
                </div>

                <div className="min-w-0">
                  <p className="text-xs text-gray-500">Seller</p>
                  <p className="break-all text-sm font-medium text-gray-800">
                    {listing.seller_email}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-start gap-3">
                <MapPin size={18} className="shrink-0 text-gray-400" />
                <p className="text-sm text-gray-600">
                  {listing.location || "Location not specified"}
                </p>
              </div>
            </div>

            {/* Message seller form */}
            <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
              <div className="flex items-center gap-2">
                <MessageCircle size={20} className="text-blue-600" />
                <h2 className="text-lg font-bold text-gray-900">
                  Message Seller
                </h2>
              </div>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                Interested in this item? Send a message directly to the seller.
              </p>

              <form
                onSubmit={handleSendMessage}
                className="mt-5 space-y-4"
              >
                {/* Buyer email */}
                <div>
                  <label
                    htmlFor="buyerEmail"
                    className="mb-1.5 block text-sm font-medium text-gray-700"
                  >
                    Your Email
                  </label>

                  <div className="flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-3 focus-within:border-blue-400">
                    <Mail size={16} className="shrink-0 text-gray-400" />

                    <input
                      id="buyerEmail"
                      type="email"
                      required
                      value={buyerEmail}
                      onChange={(event) =>
                        setBuyerEmail(event.target.value)
                      }
                      placeholder="you@example.com"
                      className="w-full text-sm outline-none"
                    />
                  </div>
                </div>

                {/* Message */}
                <div>
                  <label
                    htmlFor="buyerMessage"
                    className="mb-1.5 block text-sm font-medium text-gray-700"
                  >
                    Message
                  </label>

                  <textarea
                    id="buyerMessage"
                    required
                    minLength={5}
                    maxLength={2000}
                    rows={5}
                    value={message}
                    onChange={(event) =>
                      setMessage(event.target.value)
                    }
                    placeholder="Hi, is this item still available?"
                    className="w-full resize-y rounded-xl border border-gray-200 px-3 py-3 text-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
                  />

                  <p className="mt-1 text-right text-xs text-gray-400">
                    {message.length}/2000
                  </p>
                </div>

                {/* Error */}
                {messageError && (
                  <div className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
                    {messageError}
                  </div>
                )}

                {/* Success */}
                {success && (
                  <div className="rounded-xl bg-green-50 p-3 text-sm leading-5 text-green-700">
                    {success}
                  </div>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={sending}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {sending ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send size={18} />
                      Send Message
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Safety notice */}
            <div className="rounded-2xl bg-amber-50 p-4">
              <p className="text-xs font-semibold text-amber-800">
                Stay Safe
              </p>
              <p className="mt-1 text-xs leading-5 text-amber-700">
                Always verify the item and seller before making a purchase.
                Avoid sending money before confirming the item.
              </p>
            </div>
          </aside>
        </div>

        {/* Back to marketplace */}
        <div className="mt-10 border-t border-gray-200 pt-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-800"
          >
            <ArrowLeft size={16} />
            Back to Marketplace
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="mt-10 border-t border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 text-center sm:px-6 lg:px-8">
          <p className="text-sm font-bold">
            Mini<span className="text-blue-600">Market</span>
          </p>
          <p className="mt-2 text-xs text-gray-400">
            Buy, sell, and discover great deals in your community.
          </p>
        </div>
      </footer>
    </main>
  );
}

export default function ListingDetailPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-gray-50">
          <div className="flex flex-col items-center gap-3 text-gray-500">
            <Loader2 size={32} className="animate-spin text-blue-600" />
            <p>Loading listing...</p>
          </div>
        </main>
      }
    >
      <ListingDetailContent />
    </Suspense>
  );
}
