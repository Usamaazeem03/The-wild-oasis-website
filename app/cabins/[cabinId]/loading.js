export default function CabinOverviewLoading() {
  return (
    <div
      role="status"
      aria-label="Loading cabin overview"
      className="max-w-6xl mx-auto mt-8"
    >
      <span className="sr-only">Loading cabin overview...</span>

      <div aria-hidden="true" className="motion-safe:animate-pulse">
        <div className="grid md:grid-cols-[3fr_4fr] gap-10 md:gap-20 border border-primary-800 py-3 px-6 md:px-10 mb-24">
          <div className="min-h-72 bg-primary-900 md:scale-[1.15] md:-translate-x-3" />

          <div>
            <div className="mb-5 bg-primary-950 p-6 pb-1 md:translate-x-[-254px] md:w-[150%]">
              <div className="flex items-center h-[72px]">
                <div className="h-14 w-80 max-w-full rounded bg-primary-800" />
              </div>
            </div>

            <div className="mb-10">
              {[
                "w-full",
                "w-full",
                "w-11/12",
                "w-full",
                "w-full",
                "w-10/12",
                "w-full",
                "w-3/4",
              ].map((width, index) => (
                <div key={index} className="flex items-center h-7">
                  <div className={`h-4 ${width} rounded bg-primary-900`} />
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-4 mb-7">
              {["w-48", "w-80", "w-60"].map((width) => (
                <div key={width} className="flex gap-3 items-center h-7">
                  <div className="h-5 w-5 shrink-0 rounded-full bg-primary-800" />
                  <div
                    className={`h-4 ${width} max-w-full rounded bg-primary-900`}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-center items-center h-12">
          <div className="h-10 w-[640px] max-w-full rounded bg-primary-800" />
        </div>
      </div>
    </div>
  );
}
