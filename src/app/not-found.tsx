import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-xl px-5 py-28 text-center">
      <p className="font-display text-7xl font-bold text-gradient">404</p>
      <h1 className="mt-4 font-display text-3xl font-bold">This page went missing.</h1>
      <Link href="/" className="btn mt-6">Back home</Link>
    </section>
  );
}
