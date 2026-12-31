import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function SubscriberList() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [actionError, setActionError] = useState("");
  const subscribers = trpc.blog.subscribers.list.useQuery({ page, search });
  const remove = trpc.blog.subscribers.delete.useMutation({
    onSuccess: async result => {
      if (!result.success) setActionError("The subscriber was not deleted. Refresh the list and try again.");
      await subscribers.refetch();
    },
    onError: error => setActionError(error.message),
  });
  const data = subscribers.data;
  const exportPage = () => {
    const cell = (value: unknown) => {
      const text = String(value ?? "");
      return `"${(/^[=+@\-\t\r]/.test(text) ? "'" + text : text).replace(/"/g, '""')}"`;
    };
    const csv = [
      ["Email", "Name", "Source", "Active", "Subscribed at"],
      ...(data?.rows ?? []).map(row => [row.email, row.name, row.source, row.isActive ? "Yes" : "No", new Date(row.subscribedAt).toISOString()]),
    ].map(row => row.map(cell).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `mysentry-subscribers-page-${page}.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return <section className="mx-auto max-w-6xl space-y-5 text-slate-950">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div><h1 className="text-2xl font-bold">Email subscribers</h1><p className="mt-2 text-sm text-slate-600">{data?.total ?? 0} subscribers in the existing website signup list.</p></div>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => subscribers.refetch()} disabled={subscribers.isFetching}>Refresh</Button>
        <Button variant="outline" onClick={exportPage} disabled={!data?.rows.length}>Export this page</Button>
      </div>
    </div>
    <label className="block max-w-lg text-sm font-medium">Search email address
      <Input type="search" className="mt-2 bg-white" value={search} onChange={event => { setSearch(event.target.value); setPage(1); }} />
    </label>
    {subscribers.error && <p role="alert" className="rounded-lg bg-red-50 p-4 text-red-900">The subscriber list could not load. {subscribers.error.message}</p>}
    {actionError && <p role="alert" className="rounded-lg bg-red-50 p-4 text-red-900">{actionError}</p>}
    {subscribers.isLoading ? <p role="status">Loading subscribers...</p> : data && <>
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-slate-50"><tr>{["Email", "Name", "Source", "Status", "Subscribed", "Action"].map(title => <th className="p-4" key={title}>{title}</th>)}</tr></thead>
          <tbody>{data.rows.map(row => <tr key={row.id} className="border-t border-slate-200">
            <td className="p-4">{row.email}</td><td className="p-4">{row.name || "Not provided"}</td><td className="p-4">{row.source || "Website"}</td>
            <td className="p-4">{row.isActive ? "Active" : "Unsubscribed"}</td><td className="p-4">{new Date(row.subscribedAt).toLocaleString()}</td>
            <td className="p-4"><Button variant="outline" size="sm" disabled={remove.isPending} aria-label={`Delete ${row.email}`} onClick={() => {
              if (!window.confirm(`Permanently delete ${row.email} from the subscriber list?`)) return;
              setActionError(""); remove.mutate({ id: row.id });
            }}>Delete</Button></td>
          </tr>)}</tbody>
        </table>
        {data.rows.length === 0 && <p className="p-6">No matching subscribers.</p>}
      </div>
      <div className="flex items-center gap-4">
        <Button variant="outline" disabled={page <= 1 || subscribers.isFetching} onClick={() => setPage(page - 1)}>Previous</Button>
        <span>Page {page} of {Math.max(1, Math.ceil(data.total / data.pageSize))}</span>
        <Button variant="outline" disabled={page * data.pageSize >= data.total || subscribers.isFetching} onClick={() => setPage(page + 1)}>Next</Button>
      </div>
    </>}
  </section>;
}
