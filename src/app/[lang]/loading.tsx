export default function Loading() {
  return (
    <div className="container-page grid min-h-[50vh] place-items-center py-20" aria-busy>
      <div className="flex flex-col items-center gap-4 text-gold-600">
        <span className="h-10 w-10 animate-spin rounded-full border-2 border-gold-200 border-t-burgundy-700" />
      </div>
    </div>
  );
}
