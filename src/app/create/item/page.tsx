
"use client";

import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { ChevronDown, Loader2, Upload, X } from "lucide-react";
import Link from "next/link";

import { supabase } from "@/lib/supabase";
import { CATEGORIES } from "@/lib/types";
import { formatPrice } from "@/lib/utils";

const categories = CATEGORIES.filter((item) => item !== "All");

const labelClass = "mb-0.5 block text-[11px] font-medium text-gray-700";

const baseInputClass =
  "rounded-md border border-gray-200 bg-gray-100/70 px-3 py-1 text-xs outline-none transition placeholder:text-gray-400 focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-50 disabled:opacity-60";

const inputClass = `w-full ${baseInputClass}`;

export default function CreateItemPage() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [sellerEmail, setSellerEmail] = useState("");
  const [location, setLocation] = useState("Palo Alto, CA");

  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Please choose a JPEG, PNG, or WebP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be smaller than 5MB.");
      event.target.value = "";
      return;
    }

    setPhoto(file);
    setPreview(URL.createObjectURL(file));
  }

  function removePhoto() {
    setPhoto(null);
    setPreview("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!photo) {
      setError("Please add a photo.");
      return;
    }

    if (!title.trim()) {
      setError("Please enter a title.");
      return;
    }

    if (!category) {
      setError("Please select a category.");
      return;
    }

    const parsedPrice = Number(price);

    if (!price || !Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setError("Please enter a price greater than zero.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(sellerEmail.trim())) {
      setError("Please enter a valid contact email.");
      return;
    }

    setLoading(true);

    let uploadedFilePath: string | null = null;

    try {
      const extension = photo.name.split(".").pop()?.toLowerCase() || "jpg";
      const filePath = `${crypto.randomUUID()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from("listing-images")
        .upload(filePath, photo, {
          cacheControl: "3600",
          upsert: false,
          contentType: photo.type,
        });

      if (uploadError) {
        throw new Error(`Image upload failed: ${uploadError.message}`);
      }

      uploadedFilePath = filePath;

      const { data: publicData } = supabase.storage
        .from("listing-images")
        .getPublicUrl(filePath);

      const { data: insertedListing, error: insertError } = await supabase
        .from("listings")
        .insert({
          title: title.trim(),
          description: description.trim(),
          price: parsedPrice,
          category,
          seller_email: sellerEmail.trim().toLowerCase(),
          image_url: publicData.publicUrl,
          location: location.trim() || null,
        })
        .select()
        .single();

      if (insertError) {
        throw new Error(`Failed to save listing: ${insertError.message}`);
      }

      if (!insertedListing) {
        throw new Error("Listing was not created. Please try again.");
      }

      window.location.href = "/";
    } catch (err) {
      console.error("Error creating listing:", err);

      if (uploadedFilePath) {
        const { error: cleanupError } = await supabase.storage
          .from("listing-images")
          .remove([uploadedFilePath]);

        if (cleanupError) {
          console.error("Image cleanup failed:", cleanupError.message);
        }
      }

      setError(
        err instanceof Error
          ? err.message
          : "Failed to create listing. Please try again."
      );

      setLoading(false);
    }
  }

  const previewPrice = Number(price);

  return (
    <main className="h-[calc(100dvh-3.5rem)] w-full overflow-hidden bg-gray-100">
      <div className="mx-auto h-full w-full max-w-6xl px-3 py-2 sm:px-5 lg:px-6 lg:py-3">
        <div className="grid h-full min-h-0 grid-cols-1 gap-3 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:gap-5">

          {/* FORM */}
          <form
            onSubmit={handleSubmit}
            className="flex h-full min-h-0 min-w-0 flex-col gap-1.5"
          >
            {/* Brand */}
            <Link href="/" className="flex shrink-0 items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-xs font-semibold text-white">
                F
              </span>
              <span className="text-lg font-bold tracking-tight text-gray-900">
                Marketplace
              </span>
            </Link>

            {/* Photo */}
            <div className="flex min-h-[65px] flex-1 flex-col">
              <label className={labelClass}>Photos</label>

              {preview ? (
                <div className="relative min-h-0 flex-1 overflow-hidden rounded-lg border border-gray-200 bg-white">
                  <img
                    src={preview}
                    alt="Selected photo"
                    className="h-full w-full object-cover"
                  />

                  <button
                    type="button"
                    onClick={removePhoto}
                    disabled={loading}
                    aria-label="Remove photo"
                    className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-red-500 text-white hover:bg-red-600 disabled:opacity-50"
                  >
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <label className="flex min-h-0 flex-1 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-gray-300 bg-white px-3 text-center transition hover:border-blue-400 hover:bg-blue-50/30">
                  <Upload size={20} className="text-gray-500" />

                  <p className="text-xs italic text-gray-600">
                    Add photos
                  </p>

                  <p className="text-[10px] text-gray-400">
                    JPEG, PNG, or WebP (max 5MB)
                  </p>

                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handlePhotoChange}
                    disabled={loading}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            {/* Title */}
            <div className="shrink-0">
              <label htmlFor="title" className={labelClass}>
                Title *
              </label>
              <input
                id="title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="What are you selling?"
                maxLength={255}
                disabled={loading}
                className={inputClass}
              />
            </div>

            {/* Category */}
            <div className="shrink-0">
              <label htmlFor="category" className={labelClass}>
                Category *
              </label>

              <div className="relative inline-block">
                <select
                  id="category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  disabled={loading}
                  className={`${baseInputClass} w-auto min-w-[150px] appearance-none pr-8 ${
                    category ? "text-gray-900" : "text-gray-400"
                  }`}
                >
                  <option value="">Select a category</option>
                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>

                <ChevronDown
                  size={14}
                  className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400"
                />
              </div>
            </div>

            {/* Price */}
            <div className="shrink-0">
              <label htmlFor="price" className={labelClass}>
                Price *
              </label>
              <input
                id="price"
                type="number"
                inputMode="decimal"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="0.00"
                min="0.01"
                step="0.01"
                disabled={loading}
                className={inputClass}
              />
            </div>

            {/* Location */}
            <div className="shrink-0">
              <label htmlFor="location" className={labelClass}>
                Location
              </label>
              <input
                id="location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                maxLength={255}
                placeholder="City, State"
                disabled={loading}
                className={inputClass}
              />
            </div>

            {/* Email */}
            <div className="shrink-0">
              <label htmlFor="sellerEmail" className={labelClass}>
                Contact Email *
              </label>
              <input
                id="sellerEmail"
                type="email"
                value={sellerEmail}
                onChange={(e) => setSellerEmail(e.target.value)}
                placeholder="your@email.com"
                maxLength={255}
                disabled={loading}
                className={inputClass}
              />
            </div>

            {/* Description */}
            <div className="shrink-0">
              <label htmlFor="description" className={labelClass}>
                Description
              </label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe your item..."
                rows={2}
                maxLength={5000}
                disabled={loading}
                className={`${inputClass} resize-none`}
              />
            </div>

            {/* Error */}
            {error && (
              <div className="shrink-0 rounded-md border border-red-200 bg-red-50 px-3 py-1 text-[11px] text-red-700">
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full shrink-0 items-center justify-center gap-2 rounded-md bg-blue-600 px-4 py-1.5 text-xs font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  Creating listing...
                </>
              ) : (
                "Create Listing"
              )}
            </button>
          </form>

          {/* PREVIEW */}
          <section className="hidden h-full min-h-0 min-w-0 flex-col lg:flex">
            <h2 className="shrink-0 pt-1 text-center text-base font-semibold text-gray-900">
              Preview
            </h2>

            <div className="mt-2 flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
              {/* Image */}
              <div className="h-[38%] min-h-0 shrink-0 overflow-hidden">
                {preview ? (
                  <img
                    src={preview}
                    alt="Listing preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="placeholder-hatch h-full w-full" />
                )}
              </div>

              {/* Preview content */}
              <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-3 pt-4">
                <h3 className="break-words text-lg font-bold text-gray-900">
                  {title.trim() || "Title"}
                </h3>

                <p className="mt-1.5 text-base font-bold text-gray-900">
                  {price && Number.isFinite(previewPrice) && previewPrice > 0
                    ? formatPrice(previewPrice)
                    : "Price"}
                </p>

                <p className="mt-2 text-[11px] leading-5 text-gray-500">
                  Listed just now
                  <br />
                  in {location.trim() || "an unspecified location"}
                </p>

                {category && (
                  <p className="mt-2 text-[11px] text-gray-500">
                    Category: {category}
                  </p>
                )}

                {description.trim() && (
                  <>
                    <h4 className="mt-3 text-xs font-semibold text-gray-900">
                      Description
                    </h4>
                    <p className="mt-1 whitespace-pre-wrap break-words text-xs text-gray-600">
                      {description}
                    </p>
                  </>
                )}

                <h4 className="mt-3 text-xs font-semibold text-gray-900">
                  Seller Information
                </h4>
                <p className="mt-1 break-all text-xs text-gray-600">
                  {sellerEmail.trim() || "seller@email.com"}
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
