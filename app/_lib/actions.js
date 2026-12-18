"use server";

import { signIn, signOut } from "./auth";
import { auth } from "@/app/_lib/auth";
import { supabase } from "./supabase";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function updateGuestAction(formData) {
  const session = await auth();
  if (!session?.user?.email)
    throw new Error("You must be logged in to update your profile.");

  const nationalID = formData.get("nationalID");
  const nationalityValue = formData.get("nationality");
  if (typeof nationalityValue !== "string" || !nationalityValue) {
    throw new Error("Please select your nationality.");
  }

  const [nationality, countryFlag] = nationalityValue.split("%");
  if (!/^[a-zA-Z0-9]{8,12}$/.test(nationalID)) {
    throw new Error("Please enter a valid national ID number.");
  }
  const updateData = {
    nationalID,
    nationality,
    countryFlag,
  };
  const { data: updatedGuests, error: updateError } = await supabase
    .from("guests")
    .update(updateData)
    .eq("email", session.user.email)
    .select("id");

  if (updateError) {
    console.error("Could not update guest profile:", updateError);
    throw new Error("Guest could not be updated");
  }

  if (!updatedGuests?.length) {
    const { error: insertError } = await supabase.from("guests").insert({
      email: session.user.email,
      fullName: session.user.name ?? session.user.email,
      ...updateData,
    });

    if (insertError) {
      console.error("Could not create guest profile:", insertError);
      throw new Error("Guest profile could not be saved");
    }
  }

  revalidatePath("/account/profile");
}

export async function deleteReservationAction(bookingId) {
  const session = await auth();
  if (!session?.user?.email)
    throw new Error("You must be logged in to delete a reservation.");

  const { data: guest, error: guestError } = await supabase
    .from("guests")
    .select("id")
    .eq("email", session.user.email)
    .maybeSingle();

  if (guestError) {
    console.error("Could not find guest for reservation deletion:", guestError);
    throw new Error("Your guest profile could not be loaded.");
  }

  if (!guest) {
    throw new Error("Your guest profile could not be found.");
  }

  const { data: deletedBooking, error: deleteError } = await supabase
    .from("bookings")
    .delete()
    .eq("id", bookingId)
    .eq("guestId", guest.id)
    .select("id")
    .maybeSingle();

  if (deleteError) {
    console.error("Could not delete reservation:", deleteError);
    throw new Error("Booking could not be deleted");
  }

  if (!deletedBooking) {
    throw new Error(
      "Reservation not found or you do not have permission to delete it.",
    );
  }

  revalidatePath("/account/reservations");
}

export async function createReservationAction(bookingData, formData) {
  const session = await auth();
  if (!session?.user?.email)
    throw new Error("You must be logged in to create a reservation.");

  if (!formData || typeof formData.get !== "function") {
    throw new Error("Reservation details could not be submitted.");
  }

  const cabinId = Number(bookingData?.cabinId);
  const startDate = bookingData?.startDate;
  const endDate = bookingData?.endDate;
  const datePattern = /^\d{4}-\d{2}-\d{2}$/;
  const startTime = Date.parse(`${startDate}T00:00:00Z`);
  const endTime = Date.parse(`${endDate}T00:00:00Z`);

  if (
    !Number.isSafeInteger(cabinId) ||
    cabinId <= 0 ||
    typeof startDate !== "string" ||
    typeof endDate !== "string" ||
    !datePattern.test(startDate) ||
    !datePattern.test(endDate) ||
    !Number.isFinite(startTime) ||
    !Number.isFinite(endTime) ||
    endTime <= startTime
  ) {
    throw new Error("Please select valid reservation dates.");
  }

  const numNights = (endTime - startTime) / 86_400_000;
  const numGuestsValue = formData.get("numGuests");
  const numGuests = Number(numGuestsValue);
  const observationsValue = formData.get("observations");
  if (
    typeof numGuestsValue !== "string" ||
    !/^\d+$/.test(numGuestsValue) ||
    !Number.isSafeInteger(numGuests) ||
    typeof observationsValue !== "string"
  ) {
    throw new Error("Please provide valid reservation details.");
  }

  const { data: guest, error: guestError } = await supabase
    .from("guests")
    .select("id")
    .eq("email", session.user.email)
    .maybeSingle();

  if (guestError) {
    console.error("Could not load guest for reservation:", guestError);
    throw new Error("Your guest profile could not be loaded.");
  }
  if (!guest) throw new Error("Your guest profile could not be found.");

  const { data: cabin, error: cabinError } = await supabase
    .from("cabins")
    .select("maxCapacity, regularPrice, discount")
    .eq("id", cabinId)
    .maybeSingle();

  if (cabinError) {
    console.error("Could not load cabin for reservation:", cabinError);
    throw new Error("Cabin could not be loaded.");
  }
  if (!cabin) throw new Error("Cabin could not be found.");
  if (numGuests < 1 || numGuests > cabin.maxCapacity) {
    throw new Error("Please select a valid number of guests.");
  }

  const { data: overlappingBookings, error: availabilityError } = await supabase
    .from("bookings")
    .select("id")
    .eq("cabinId", cabinId)
    .lt("startDate", endDate)
    .gt("endDate", startDate)
    .limit(1);

  if (availabilityError) {
    console.error("Could not check cabin availability:", availabilityError);
    throw new Error("Cabin availability could not be checked.");
  }
  if (overlappingBookings?.length) {
    throw new Error("Those dates are no longer available.");
  }

  const totalPrice = (cabin.regularPrice - cabin.discount) * numNights;
  const { error: createError } = await supabase.from("bookings").insert({
    cabinId,
    guestId: guest.id,
    startDate,
    endDate,
    numNights,
    numGuests,
    observations: observationsValue.slice(0, 500),
    totalPrice,
    status: "unconfirmed",
  });

  if (createError) {
    console.error("Could not create reservation:", createError);
    throw new Error("Reservation could not be created.");
  }

  revalidatePath("/account/reservations");
  revalidatePath(`/cabins/${cabinId}`);
  redirect("/account/reservations");
}

export async function updateReservationAction(formData) {
  // Authentication
  const session = await auth();
  if (!session?.user?.email)
    throw new Error("You must be logged in to update a reservation.");
  // Authorization
  const bookingIdValue = formData.get("bookingId");
  const bookingId = Number(bookingIdValue);
  if (
    typeof bookingIdValue !== "string" ||
    !/^\d+$/.test(bookingIdValue) ||
    !Number.isSafeInteger(bookingId) ||
    bookingId <= 0
  ) {
    throw new Error("A valid reservation is required.");
  }

  const numGuestsValue = formData.get("numGuests");
  const numGuests = Number(numGuestsValue);
  const observationsValue = formData.get("observations");
  if (
    typeof numGuestsValue !== "string" ||
    !/^\d+$/.test(numGuestsValue) ||
    !Number.isSafeInteger(numGuests) ||
    typeof observationsValue !== "string"
  ) {
    throw new Error("Please provide valid reservation details.");
  }

  const { data: guest, error: guestError } = await supabase
    .from("guests")
    .select("id")
    .eq("email", session.user.email)
    .maybeSingle();

  if (guestError) {
    console.error("Could not find guest for reservation update:", guestError);
    throw new Error("Your guest profile could not be loaded.");
  }

  if (!guest) {
    throw new Error("Your guest profile could not be found.");
  }

  const { data: booking, error: bookingError } = await supabase
    .from("bookings")
    .select("id, cabinId, cabins(maxCapacity)")
    .eq("id", bookingId)
    .eq("guestId", guest.id)
    .maybeSingle();

  if (bookingError) {
    console.error("Could not load reservation for update:", bookingError);
    throw new Error("Reservation could not be loaded.");
  }

  if (!booking) {
    throw new Error(
      "Reservation not found or you do not have permission to update it.",
    );
  }

  const maxCapacity = booking.cabins?.maxCapacity;
  if (
    !Number.isInteger(maxCapacity) ||
    numGuests < 1 ||
    numGuests > maxCapacity
  ) {
    throw new Error("Please select a valid number of guests.");
  }

  // Update the reservation
  const updateData = {
    numGuests,
    observations: observationsValue.slice(0, 500),
  };

  // Mutation: Update the booking in the database
  const { data: updatedBooking, error: updateError } = await supabase
    .from("bookings")
    .update(updateData)
    .eq("id", bookingId)
    .eq("guestId", guest.id)
    .select()
    .maybeSingle();

  // Error handling for the update operation
  if (updateError) {
    console.error("Could not update reservation:", updateError);
    throw new Error("Booking could not be updated");
  }

  if (!updatedBooking) {
    throw new Error("Reservation could not be updated.");
  }
  // Revalidate the reservations page to reflect the updated data
  revalidatePath(`/account/reservations/edit/${bookingId}`);

  // redirect to the reservations page after successful update
  redirect("/account/reservations");
}

export async function signInAction() {
  await signIn("google", { redirectTo: "/account" });
}

export async function signOutAction() {
  await signOut({ redirectTo: "/" });
}
