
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
      <div className="mx-auto flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gray-200">
        <div className="h-6 w-6 rounded-full bg-gray-300" />
      </div>

      <h2 className="mt-5 text-sm font-semibold text-gray-900 sm:text-base">
        {title}
      </h2>

      <p className="mt-3 text-xs leading-relaxed text-gray-500">
        {description}
      </p>
    </>
  );
}

export default function ChooseListingTypePage() {
  return (
    <div className="flex h-[calc(100dvh-3.5rem)] w-full gap-5 overflow-hidden px-3 py-3 sm:gap-6 sm:px-6 sm:py-4">
      {/* Sidebar */}
      <div className="h-full shrink-0">
        <Sidebar />
      </div>

      {/* Main Content */}
      <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        {/* Page Title */}
        <div className="shrink-0">
          <h1 className="text-center text-xl font-semibold tracking-tight text-gray-900 sm:text-2xl lg:text-3xl">
            Choose listing type
          </h1>
        </div>

        {/* Listing Type Cards */}
        <div className="mt-5 grid min-h-0 flex-1 grid-cols-2 content-start gap-3 sm:mt-6 sm:gap-4 xl:grid-cols-4">
          {listingTypes.map((type) => {
            const cardClass =
              "flex min-h-[150px] flex-col items-center justify-center rounded-xl border border-gray-200 bg-white px-3 py-5 text-center shadow-sm sm:min-h-[170px] sm:px-4 sm:py-6";

            if (type.href) {
              return (
                <Link
                  key={type.title}
                  href={type.href}
                  className={`${cardClass} transition hover:border-blue-300 hover:shadow-md`}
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
