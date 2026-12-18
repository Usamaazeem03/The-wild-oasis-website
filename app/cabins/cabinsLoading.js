export default function CabinLoading() {
  return (
    <div role="status" aria-label="Loading cabins">
      <span className="sr-only">Loading cabins...</span>
      <div
        aria-hidden="true"
        className="grid sm:grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 xl:gap-14 motion-safe:animate-pulse"
      >
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="flex border border-primary-800">
            <div className="flex-1 border-r border-primary-800 bg-primary-900" />

            <div className="w-[70%] bg-primary-950">
              <div className="pt-5 pb-4 px-7">
                <div className="flex items-center h-8 mb-3">
                  <div className="h-6 w-28 max-w-full rounded bg-primary-800" />
                </div>

                <div className="flex gap-3 items-center h-7 mb-2">
                  <div className="h-5 w-5 shrink-0 rounded-full bg-primary-800" />
                  <div className="h-4 w-36 max-w-full rounded bg-primary-900" />
                </div>

                <div className="flex gap-3 justify-end items-center h-9">
                  <div className="h-7 w-20 rounded bg-primary-800" />
                  <div className="h-4 w-12 rounded bg-primary-900" />
                </div>
              </div>

              <div className="flex justify-end border-t border-primary-800">
                <div className="max-w-full border-l border-primary-800 py-4 px-6">
                  <div className="flex items-center h-6">
                    <div className="h-4 w-44 max-w-full rounded bg-primary-800" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
