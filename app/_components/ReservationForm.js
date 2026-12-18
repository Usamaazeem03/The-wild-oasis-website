"use client";
import { useReservation } from "./ReservationContext";
import Image from "next/image";
import { format } from "date-fns";
import { createReservationAction } from "../_lib/actions";
function ReservationForm({ cabin, user }) {
  const { range } = useReservation();
  // CHANGE
  const { maxCapacity } = cabin;
  const startDate = range.from;
  const endDate = range.to;

  const bookingData = {
    cabinId: cabin.id,
    startDate: startDate ? format(startDate, "yyyy-MM-dd") : null,
    endDate: endDate ? format(endDate, "yyyy-MM-dd") : null,
  };
  const createBookingWithData = createReservationAction.bind(null, bookingData);

  return (
    <div className="flex min-w-0 flex-col bg-primary-900">
      <div className="bg-primary-800 text-primary-300 px-6 py-3 sm:px-8 xl:px-10 flex flex-wrap gap-3 justify-between items-center">
        <p>Logged in as</p>

        <div className="flex gap-4 items-center">
          <Image
            // Important to display google profile images
            referrerPolicy="no-referrer"
            className="h-8 rounded-full"
            src={user.image}
            alt={user.name ?? "Profile"}
            width={32}
            height={32}
          />
          <p>{user.name}</p>
        </div>
      </div>

      <p className="px-6 pt-4 text-primary-200 sm:px-8 xl:px-10">
        {range.from && range.to
          ? `${format(range.from, "EEE, MMM d yyyy")} to ${format(range.to, "EEE, MMM d yyyy")}`
          : "Choose your check-in and check-out dates"}
      </p>
      <form
        action={createBookingWithData}
        className="flex flex-1 flex-col gap-5 px-6 py-8 text-lg sm:px-8 xl:px-10"
      >
        <div className="space-y-2">
          <label htmlFor="numGuests">How many guests?</label>
          <select
            name="numGuests"
            id="numGuests"
            className="px-5 py-3 bg-primary-200 text-primary-800 w-full min-w-0 shadow-sm rounded-sm"
            required
          >
            <option value="" key="">
              Select number of guests...
            </option>
            {Array.from({ length: maxCapacity }, (_, i) => i + 1).map((x) => (
              <option value={x} key={x}>
                {x} {x === 1 ? "guest" : "guests"}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label htmlFor="observations">
            Anything we should know about your stay?
          </label>
          <textarea
            name="observations"
            id="observations"
            className="px-5 py-3 bg-primary-200 text-primary-800 w-full min-h-24 shadow-sm rounded-sm placeholder:text-primary-600"
            placeholder="Any pets, allergies, special requirements, etc.?"
          />
        </div>

        <div className="mt-auto flex flex-wrap justify-end items-center gap-4 pt-2">
          <p className="text-primary-300 text-base">
            {range.from && range.to
              ? "Dates selected"
              : "Start by selecting dates"}
          </p>

          <button
            disabled={!range.from || !range.to}
            className="bg-accent-500 px-8 py-4 text-primary-800 font-semibold hover:bg-accent-600 transition-all disabled:cursor-not-allowed disabled:bg-gray-500 disabled:text-gray-300"
          >
            Reserve now
          </button>
        </div>
      </form>
    </div>
  );
}

export default ReservationForm;
