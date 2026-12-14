export async function MostViewedSection() {
  return (
    <section className="min-h-40 rounded-3xl border border-zinc-200 bg-white p-6">
      <h2 className="text-xl font-semibold">Mais vistos</h2>
      <p className="mt-4 text-sm text-zinc-600">O ranking aparecerá quando o banco for conectado.</p>
    </section>
  );
}

export async function MostReactedSection() {
  return (
    <section className="min-h-40 rounded-3xl border border-zinc-200 bg-white p-6">
      <h2 className="text-xl font-semibold">Mais reagidos</h2>
      <p className="mt-4 text-sm text-zinc-600">O ranking aparecerá quando o banco for conectado.</p>
    </section>
  );
}
