"use client";

import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type RowData,
  type SortingState,
} from "@tanstack/react-table";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { Input } from "@/components/ui/input";

export function DataTableSkeleton({ rows = 6, columns = 5 }: { rows?: number; columns?: number }) {
  return (
    <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/40">
      <div className="flex items-center justify-between border-b border-zinc-800 p-4">
        <div className="h-10 w-full max-w-sm animate-pulse rounded-lg bg-zinc-800" />
      </div>
      <div className="space-y-4 p-5">
        <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
          {Array.from({ length: columns }, (_, index) => <div key={index} className="h-4 animate-pulse rounded bg-zinc-800" />)}
        </div>
        {Array.from({ length: rows }, (_, row) => (
          <div key={row} className="grid gap-4 border-t border-zinc-800 pt-4" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
            {Array.from({ length: columns }, (_, column) => <div key={column} className="h-8 animate-pulse rounded bg-zinc-800/70" />)}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Searchable, sortable, paginated TanStack table used across data pages. */
export function DataTable<TData extends RowData>({ columns, data, searchPlaceholder = "Cari data...", emptyTitle = "Belum ada data", emptyDescription = "Data yang sesuai akan muncul di sini." }: {
  columns: ColumnDef<TData, unknown>[];
  data: TData[];
  searchPlaceholder?: string;
  emptyTitle?: string;
  emptyDescription?: string;
}) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const table = useReactTable({
    data,
    columns,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  return (
    <div>
      <div className="border-b border-zinc-800 p-4">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-500" />
          <Input className="pl-9" placeholder={searchPlaceholder} value={globalFilter} onChange={(event) => setGlobalFilter(event.target.value)} />
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-zinc-900/60 text-xs uppercase tracking-wide text-zinc-500">
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id}>
                {group.headers.map((header) => (
                  <th key={header.id} className="px-5 py-3.5 font-medium">
                    {header.isPlaceholder ? null : (
                      <button className={header.column.getCanSort() ? "cursor-pointer select-none" : ""} onClick={header.column.getToggleSortingHandler()}>
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        {{ asc: " ↑", desc: " ↓" }[header.column.getIsSorted() as string] ?? ""}
                      </button>
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-zinc-800/80">
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id} className="transition-colors hover:bg-zinc-900/60">
                {row.getVisibleCells().map((cell) => <td key={cell.id} className="px-5 py-4 text-zinc-300">{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
        {table.getRowModel().rows.length === 0 && <EmptyState title={emptyTitle} description={emptyDescription} />}
      </div>
      <div className="flex items-center justify-between border-t border-zinc-800 px-5 py-3 text-xs text-zinc-500">
        <span>{table.getFilteredRowModel().rows.length} data</span>
        <div className="flex items-center gap-2">
          <button className="rounded-md p-1 hover:bg-zinc-800 disabled:opacity-30" aria-label="Halaman sebelumnya" disabled={!table.getCanPreviousPage()} onClick={() => table.previousPage()}><ChevronLeft className="size-4" /></button>
          <span>Halaman {table.getState().pagination.pageIndex + 1} dari {Math.max(table.getPageCount(), 1)}</span>
          <button className="rounded-md p-1 hover:bg-zinc-800 disabled:opacity-30" aria-label="Halaman berikutnya" disabled={!table.getCanNextPage()} onClick={() => table.nextPage()}><ChevronRight className="size-4" /></button>
        </div>
      </div>
    </div>
  );
}
