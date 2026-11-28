import Link from "next/link";
import Sidebar from "@/components/Sidebar";

const listingTypes = [
  {
    title: "Item for sale",
    description: "Sell something you no longer need",
    href: "/create/item",
  },
  {
    title: "Create multiple listings",
    description: "Coming soon",
  },
  {
    title: "Vehicle for sale",
    description: "Coming soon",
  },
  {
    title: "Home for sale or rent",
    description: "Coming soon",
  },
];

function TypeCardContent({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <>
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gray-200">
        <div className="h-7 w-7 rounded-full bg-gray-300" />
      </div>
      <h2 className="mt-8 text-base font-semibold text-gray-900">{title}</h2>
      <p className="mt-5 text-xs text-gray-500">{description}</p>
    </>
  );
}

export default function ChooseListingTypePage() {
  return (
    <div className="mx-auto flex h-full w-full max-w-6xl gap-8 px-3 py-4 sm:px-6 sm:py-6">
      <Sidebar />

      <main className="min-w-0 flex-1 overflow-y-auto">
        <h1 className="text-center text-2xl font-semibold tracking-tight text-gray-900 sm:text-3xl">
          Choose listing type
        </h1>

        <div className="mt-6 grid grid-cols-1 items-start gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {listingTypes.map((type) => {
            const cardClass =
              "block rounded-xl border border-gray-200 bg-white px-4 py-6 text-center shadow-sm";

            if (type.href) {
              return (
                <Link
                  key={type.title}
                  href={type.href}
                  className={`${cardClass} transition hover:shadow-md`}
                >
                  <TypeCardContent
                    title={type.title}
                    description={type.description}
                  />
                </Link>
              );
            }

            return (
              <div
                key={type.title}
                aria-disabled="true"
                className={`${cardClass} cursor-not-allowed`}
              >
                <TypeCardContent
                  title={type.title}
                  description={type.description}
                />
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}