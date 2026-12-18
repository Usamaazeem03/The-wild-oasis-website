"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

function Filter() {
  const searchParams = useSearchParams();
  const route = useRouter();
  const pathname = usePathname();

  function handleFilter(filter) {
    const params = new URLSearchParams(searchParams);
    params.set("capacity", filter);
    route.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }
  return (
    <div className="border border-primary-800 flex">
      <button
        className="px-5 py-2 hover:bg-primary-700"
        onClick={() => {
          handleFilter("all");
        }}
      >
        All cabins
      </button>
      <button
        className="px-5 py-2 hover:bg-primary-700"
        onClick={() => {
          handleFilter("small");
        }}
      >
        1-3 guests
      </button>
      <button
        className="px-5 py-2 hover:bg-primary-700"
        onClick={() => {
          handleFilter("medium");
        }}
      >
        4-6 guests
      </button>
      <button
        className="px-5 py-2 hover:bg-primary-700"
        onClick={() => {
          handleFilter("large");
        }}
      >
        7+ guests
      </button>
    </div>
  );
}

export default Filter;
