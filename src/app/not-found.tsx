export const metadata = {
  title: "Not Found — [BRAND NAME]",
  description: "The page you're looking for doesn't exist.",
};

export default function NotFound() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6">
      <div className="text-center">
        <div className="mx-auto mb-8 w-20 h-20 rounded-full border border-gold flex items-center justify-center">
          <span className="text-gold font-serif font-bold text-3xl">✦</span>
        </div>
        <h1 className="text-4xl md:text-6xl font-serif font-semibold mb-4 leading-tight">
          Not Found
        </h1>
        <p className="text-ink-muted mb-8 max-w-md mx-auto">
          The path you seek does not exist here. Perhaps it was never meant to
          be found.
        </p>
        <a
          href="/"
          className="inline-block px-6 py-2.5 rounded-md bg-crimson text-white text-sm font-medium hover:bg-crimson/90 transition-colors decoration-none"
        >
          Return to the working
        </a>
      </div>
    </main>
  );
}
