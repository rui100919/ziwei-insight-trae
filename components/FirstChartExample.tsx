const cells = [
  ['Life', 1, 1], ['Parents', 1, 2], ['Mind', 1, 3], ['Home', 1, 4],
  ['Siblings', 2, 1], ['Career', 2, 4], ['Partner', 3, 1], ['Friends', 3, 4],
  ['Children', 4, 1], ['Wealth', 4, 2], ['Health', 4, 3], ['Travel', 4, 4],
] as const;

export function FirstChartExample() {
  return (
    <figure aria-labelledby="first-chart-caption" className="mx-0 my-8 max-w-[35rem] rounded-2xl border border-[#8d7956] bg-[#101725] p-3 text-[#e3dfd0] sm:p-5">
      <figcaption id="first-chart-caption" className="mb-4 text-sm leading-relaxed">
        <strong className="block text-lg text-[#f6deb0]">Find the Life Palace</strong>
        Fictional example · Simplified twelve-palace layout. Highlighted box = Life (命宫 / 命宮).
      </figcaption>
      <div role="list" aria-label="Twelve palaces in a fictional chart" className="grid grid-cols-4 grid-rows-4 gap-1.5">
        {cells.map(([name, row, col]) => (
          <div
            role="listitem"
            key={name}
            style={{ gridRow: row, gridColumn: col }}
            className={name === 'Life'
              ? 'min-h-14 rounded-md border border-[#e6ba75] bg-[#3c2c20] px-1.5 py-1 text-xs text-[#ffe7bb] sm:px-2 sm:text-sm'
              : 'min-h-14 rounded-md border border-[#455069] bg-[#1a2537] px-1.5 py-1 text-xs sm:px-2 sm:text-sm'}
          >
            <strong className="font-semibold">{name}</strong>
            {name === 'Life' && <span className="block">Ju Men</span>}
          </div>
        ))}
        <div aria-hidden="true" className="col-start-2 col-span-2 row-start-2 row-span-2 grid place-content-center text-center text-sm text-[#e6ba75]">
          <span className="text-xl">✦</span>
          Twelve palaces
        </div>
      </div>
      <p className="mb-0 mt-4 text-sm leading-relaxed">
        <strong className="text-[#f6deb0]">Life → Ju Men →</strong> One possible reading: you may ask questions before making up your mind. Verify this star in the Life box before you interpret it.
      </p>
    </figure>
  );
}
