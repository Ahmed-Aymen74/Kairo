import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-32 text-center space-y-6">
      <p className="text-xs font-bold uppercase tracking-[0.28em] text-accent">
        ERROR 404
      </p>
      <h1 className="font-editorial text-6xl sm:text-8xl">OFF THE MAP.</h1>
      <p className="text-sm text-stone-500">
        The page you are looking for does not exist or has been archived.
      </p>
      <Link
        href="/"
        className="inline-block bg-accent text-white px-8 py-4 text-xs font-bold uppercase tracking-[0.22em]"
      >
        Return Home
      </Link>
    </div>
  );
}
