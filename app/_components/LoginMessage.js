import Link from "next/link";
function LoginMessage({ cabinId }) {
  const callbackUrl = cabinId ? `/cabins/${cabinId}` : "/account";

  return (
    <div className="grid bg-primary-800 ">
      <p className="text-center text-xl py-12 self-center">
        Please{" "}
        <Link
          href={`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`}
          className="underline text-accent-500"
        >
          login
        </Link>{" "}
        to reserve this
        <br /> cabin right now
      </p>
    </div>
  );
}

export default LoginMessage;
