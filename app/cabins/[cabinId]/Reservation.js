import DateSelector from "@/app/_components/DateSelector";
import LoginMessage from "@/app/_components/LoginMessage";
import ReservationForm from "@/app/_components/ReservationForm";
import { getBookedDatesByCabinId, getSettings } from "@/app/_lib/data-service";
import { auth } from "@/app/_lib/auth";
async function Reservation({ cabin }) {
  let settings = { minBookingLength: 1, maxBookingLength: 23 };
  let bookedDates = [];

  try {
    [settings, bookedDates] = await Promise.all([
      getSettings(),
      getBookedDatesByCabinId(cabin.id),
    ]);
  } catch (error) {
    // Availability is helpful for the reservation panel, but it must not
    // prevent the cabin details from rendering when the backend is unavailable.
    console.error("Could not load reservation availability", error);
  }

  const session = await auth();
  return (
    <div className="grid min-h-[400px] grid-cols-1 border border-primary-800 xl:grid-cols-2">
      <DateSelector
        settings={settings}
        bookedDates={bookedDates}
        cabin={cabin}
      />
      {session ? (
        <ReservationForm cabin={cabin} user={session.user} />
      ) : (
        <LoginMessage cabinId={cabin.id} />
      )}
    </div>
  );
}

export default Reservation;
