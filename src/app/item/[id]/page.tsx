"use client";

import { Suspense, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, Store } from "lucide-react";

import { supabase } from "@/lib/supabase";
import { Listing } from "@/lib/types";
import { formatPrice } from "@/lib/utils";
import { timeAgo } from "@/lib/time";

const inputClass =
  "w-full rounded-md border border-gray-200 bg-gray-100 px-3 py-2 text-base outline-none transition placeholder:text-gray-400 focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50 sm:text-sm";

function ItemDetailContent() {
  const params = useParams<{ id: string }>();
  const listingId = params.id;

  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [buyerEmail, setBuyerEmail] = useState("");
  const [message, setMessage] = useState("I'm interested in your item!");

  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState(false);
  const [emailSent, setEmailSent] = useState(true);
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
  async function handleSendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMessageError("");
    setSuccess(false);

    if (!listing) return;

    const trimmedEmail = buyerEmail.trim().toLowerCase();
    const trimmedMessage = message.trim();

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
      const { error: insertError } = await supabase.from("messages").insert({
        id: crypto.randomUUID(),
        listing_id: listing.id,
        buyer_email: trimmedEmail,
        seller_email: listing.seller_email,
        message: trimmedMessage,
      });

      if (insertError) {
        throw new Error(insertError.message);
      }

      // Email notification. If it fails, the message is still saved.
      let delivered = false;

      try {
        const res = await fetch("/api/notify-seller", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            listingTitle: listing.title,
            listingId: listing.id,
            sellerEmail: listing.seller_email,
            buyerEmail: trimmedEmail,
            message: trimmedMessage,
          }),
        });
        delivered = res.ok;
      } catch {
        delivered = false;
      }

      setEmailSent(delivered);
      setSuccess(true);
      setBuyerEmail("");
      setMessage("I'm interested in your item!");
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

  if (loading) {
    return (
      <main className="flex h-full items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-gray-500">
          <Loader2 size={28} className="animate-spin text-blue-600" />
          <p className="text-sm">Loading listing...</p>
        </div>
      </main>
    );
  }

  if (error || !listing) {
    return (
      <main className="px-4 py-16">
        <div className="mx-auto max-w-md rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <Store size={36} className="mx-auto text-gray-400" />
          <h1 className="mt-4 text-lg font-semibold text-gray-900">
            Listing not found
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            This item may have been removed or is no longer available.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-800"
          >
            <ArrowLeft size={14} />
            Back to Marketplace
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col px-3 py-4 sm:px-6 sm:py-6 md:h-full md:overflow-hidden">
      <Link
        href="/"
        className="inline-flex shrink-0 items-center gap-1.5 self-start text-sm text-blue-600 hover:text-blue-800"
      >
        <ArrowLeft size={14} />
        Back to Marketplace
      </Link>

      <div className="mt-4 grid grid-cols-1 gap-6 md:min-h-0 md:flex-1 md:grid-cols-[minmax(0,1fr)_280px] md:grid-rows-[minmax(0,1fr)] md:gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        {/* Image: fills the available height on desktop/tablet */}
        <div className="rounded-xl border border-gray-200 bg-white p-3 shadow-sm sm:p-4 md:h-full md:min-h-0">
          <div className="aspect-square overflow-hidden rounded-lg bg-gray-100 md:aspect-auto md:h-full">
            {listing.image_url ? (
              <img
                src={listing.image_url}
                alt={listing.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-gray-400">
                <Store size={56} />
              </div>
            )}
          </div>
        </div>

        {/* Details (scrolls inside its column only if the screen is very short) */}
        <div className="min-w-0 md:min-h-0 md:overflow-y-auto md:pr-1">
          <h1 className="break-words text-xl font-bold leading-snug text-gray-900">
            {listing.title}
          </h1>

          <p className="mt-1 text-lg font-bold text-gray-900">
            {formatPrice(Number(listing.price))}
          </p>

          <p className="mt-3 text-xs leading-5 text-gray-500">
            Listed {timeAgo(listing.created_at)}
            <br />
            in {listing.location || "an unspecified location"}
          </p>

          <p className="mt-3 text-xs text-gray-500">
            Category: {listing.category}
          </p>

          <h2 className="mt-4 text-sm font-semibold text-gray-900">
            Description
          </h2>
          <p className="mt-1 whitespace-pre-wrap break-words text-sm text-gray-600">
            {listing.description || "No description provided."}
          </p>

          <h2 className="mt-4 text-sm font-semibold text-gray-900">
            Seller Information
          </h2>
          <p className="mt-1 break-all text-sm text-gray-600">
            {listing.seller_email}
          </p>

          <h2 className="mt-4 text-sm font-semibold text-gray-900">
            Message Seller
          </h2>

          {success ? (
            <div
              className={`mt-2 rounded-lg border p-3 text-sm leading-5 ${
                emailSent
                  ? "border-green-200 bg-green-50 text-green-700"
                  : "border-amber-200 bg-amber-50 text-amber-800"
              }`}
            >
              {emailSent
                ? "Message sent successfully! The seller will receive an email notification."
                : "Message saved, but the email notification couldn't be sent."}
            </div>
          ) : (
            <form onSubmit={handleSendMessage} className="mt-2 space-y-2.5">
              <div>
                <label
                  htmlFor="buyerEmail"
                  className="mb-1 block text-xs text-gray-600"
                >
                  Your Email
                </label>
                <input
                  id="buyerEmail"
                  type="email"
                  value={buyerEmail}
                  onChange={(event) => setBuyerEmail(event.target.value)}
                  placeholder="your@email.com"
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="buyerMessage"
                  className="mb-1 block text-xs text-gray-600"
                >
                  Message
                </label>
                <textarea
                  id="buyerMessage"
                  rows={3}
                  maxLength={2000}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  className={`${inputClass} resize-none`}
                />
              </div>

              {messageError && (
                <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  {messageError}
                </div>
              )}

              <button
                type="submit"
                disabled={sending || !buyerEmail.trim()}
                className="flex w-full items-center justify-center gap-2 rounded-md bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
              >
                {sending ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Sending...
                  </>
                ) : (
                  "Send Message"
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}

export default function ItemDetailPage() {
  return (
    <Suspense
      fallback={
        <main className="flex h-full items-center justify-center">
          <Loader2 size={28} className="animate-spin text-blue-600" />
        </main>
      }
    >
      <ItemDetailContent />
    </Suspense>
  );
}