import { auth } from "../_lib/auth";

export const metadata = {
  title: "Guest area",
};

export default async function page() {
  const session = await auth();
  console.log("session", session);
  const userfirstName = session.user.name.split(" ")[0];
  return (
    <div>
      <h2 className="font-semibold text-2xl text-accent-400 mb-7">
        Welcome {userfirstName}
      </h2>
    </div>
  );
}
