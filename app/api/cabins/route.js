import { getCabins } from "@/app/_lib/data-service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const cabins = await getCabins();
    return Response.json({ cabins });
  } catch (error) {
    console.error("Failed to fetch cabins:", error);
    return Response.json(
      { message: "Failed to fetch cabins" },
      { status: 500 },
    );
  }
}
