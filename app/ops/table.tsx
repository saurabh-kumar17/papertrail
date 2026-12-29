// On a wide screen this is a normal table. On a narrow one, each row becomes a
// small block, with the column name shown beside each value.

export function Table({ headings, children }: { headings: string[]; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="block w-full text-left text-sm lg:table">
        <thead className="hidden bg-shade text-muted lg:table-header-group">
          <tr>
            {headings.map((heading) => (
              <th key={heading} scope="col" className="px-3 py-3.5 font-medium whitespace-nowrap xl:px-4">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="block lg:table-row-group">{children}</tbody>
      </table>
    </div>
  );
}

export function Row({ children }: { children: React.ReactNode }) {
  return (
    <tr className="block space-y-2 border-t border-line p-4 align-top transition-colors hover:bg-shade first:border-t-0 lg:table-row lg:first:border-t">
      {children}
    </tr>
  );
}

export function Cell({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <td className="flex gap-3 lg:table-cell lg:px-3 lg:py-4 xl:px-4">
      <span className="w-24 shrink-0 text-muted lg:hidden">{label}</span>
      <div className="min-w-0">{children}</div>
    </td>
  );
}
