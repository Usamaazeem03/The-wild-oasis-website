import { getCabin, getCabins } from "@/app/_lib/data-service";
import Cabin from "@/app/_components/cabin";
import Reservation from "./Reservation";
import { Suspense } from "react";
import Spinner from "@/app/_components/Spinner";

// Resolve cabin IDs against the current database contents on every request.
export const dynamic = "force-dynamic";

// tell next.js to pre-render all the cabins at build time
export async function generateStaticParams() {
  const cabins = await getCabins();

  return cabins.map((cabin) => ({
    cabinId: String(cabin.id),
  }));
}

export default async function Page({ params }) {
  const cabin = await getCabin(params.cabinId);
  if (!cabin) throw new Error("Cabin could not be found");

  return (
    <div className="max-w-6xl mx-auto mt-8">
      <Cabin cabin={cabin} />

      <div>
        <h2 className="mb-10 text-3xl font-semibold text-center sm:text-4xl lg:text-5xl text-accent-400">
          Reserve {cabin.name} today. Pay on arrival.
        </h2>

        <Suspense fallback={<Spinner />}>
          <Reservation cabin={cabin} />
        </Suspense>
      </div>
    </div>
  );
}
