"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

export default function ErrorPage({ error, reset }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleRetry() {
    startTransition(() => {
      router.refresh();
      reset();
    });
  }

  return (
    <section role="alert" className="flex justify-center items-center flex-col gap-6">
      <h1 className="text-3xl font-semibold">Something went wrong!</h1>
      <p className="text-lg">
        {error.digest
          ? "We couldn't load this page. Please try again."
          : error.message || "An unexpected error occurred. Please try again."}
      </p>

      <button
        type="button"
        onClick={handleRetry}
        disabled={isPending}
        className="inline-block bg-accent-500 text-primary-800 px-6 py-3 text-lg disabled:opacity-50 disabled:cursor-wait"
      >
        {isPending ? "Trying again…" : "Try again"}
      </button>
    </section>
  );
}
