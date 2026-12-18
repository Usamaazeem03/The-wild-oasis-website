import { getBookedDatesByCabinId, getCabin } from "@/app/_lib/data-service";

export const dynamic = "force-dynamic";

export async function GET(request, { params }) {
  const { cabinId } = params;

  try {
    const cabin = await getCabin(cabinId);

    if (!cabin) {
      return Response.json({ message: "Cabin could not be found" }, { status: 404 });
    }

    const bookedDates = await getBookedDatesByCabinId(cabinId);
    return Response.json({ cabin, bookedDates });
  } catch (error) {
    console.error(`Failed to fetch cabin ${cabinId}:`, error);
    return Response.json(
      { message: "Failed to fetch cabin data" },
      { status: 500 },
    );
  }
}
