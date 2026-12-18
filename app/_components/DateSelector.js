"use client";
import { differenceInCalendarDays, startOfToday } from "date-fns";
import { useState } from "react";
import { DayPicker } from "react-day-picker";
import "react-day-picker/style.css";
import { useReservation } from "./ReservationContext";

function DateSelector({ bookedDates, cabin }) {
  const { range, setRange, resetRange } = useReservation();
  const [selectionMessage, setSelectionMessage] = useState("");
  const { regularPrice, discount } = cabin;
  const numNights =
    range.from && range.to ? differenceInCalendarDays(range.to, range.from) : 0;
  const nightlyPrice = regularPrice - discount;
  const cabinPrice = nightlyPrice * numNights;

  function handleSelect(nextRange, clickedDate) {
    const isCompletingRange = range.from && !range.to && clickedDate;
    const includesBookedDate =
      isCompletingRange &&
      bookedDates.some((date) => {
        const firstDate = range.from < clickedDate ? range.from : clickedDate;
        const lastDate = range.from < clickedDate ? clickedDate : range.from;
        return date >= firstDate && date <= lastDate;
      });

    setRange(nextRange);
    setSelectionMessage(
      includesBookedDate
        ? "Those dates include an unavailable night. Please choose another range."
        : "",
    );
  }

  function clearRange() {
    resetRange();
    setSelectionMessage("");
  }

  return (
    <div className="flex min-w-0 flex-col justify-between">
      <div className="flex justify-center px-4 py-8 sm:px-6">
        <DayPicker
          className="reservation-calendar"
          selected={range}
          onSelect={handleSelect}
          mode="range"
          // Keep date selection independent of the stay limits. DayPicker
          // silently restarts a range when min/max are exceeded, which looks
          // like the checkout date was ignored. One night is the minimum;
          // booked dates are excluded from selectable ranges.
          min={1}
          disabled={[{ before: startOfToday() }, ...bookedDates]}
          excludeDisabled
          fromMonth={new Date()}
          toYear={new Date().getFullYear() + 5}
          captionLayout="dropdown"
          navLayout="around"
          numberOfMonths={2}
        />
      </div>

      {selectionMessage && (
        <p role="status" className="px-6 pb-4 text-center text-accent-300">
          {selectionMessage}
        </p>
      )}

      <div className="flex min-h-[72px] flex-wrap items-center justify-between gap-4 bg-accent-500 px-4 py-3 text-primary-800 sm:px-6">
        <div className="flex flex-wrap items-baseline gap-4">
          <p className="flex items-baseline gap-2 whitespace-nowrap">
            {discount > 0 ? (
              <>
                <span className="text-2xl">${nightlyPrice}</span>
                <span className="line-through font-semibold text-primary-700">
                  ${regularPrice}
                </span>
              </>
            ) : (
              <span className="text-2xl">${regularPrice}</span>
            )}
            <span>/night</span>
          </p>
          {numNights > 0 && (
            <>
              <p className="bg-accent-600 px-3 py-2 text-2xl">
                <span>&times;</span> <span>{numNights}</span>
              </p>
              <p>
                <span className="text-lg font-bold uppercase">Total</span>{" "}
                <span className="text-2xl font-semibold">${cabinPrice}</span>
              </p>
            </>
          )}
        </div>

        {(range.from || range.to) && (
          <button
            type="button"
            className="border border-primary-800 py-2 px-4 text-sm font-semibold"
            onClick={clearRange}
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
}

export default DateSelector;
