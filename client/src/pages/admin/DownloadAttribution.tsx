import React, { useState } from "react";

const dimensions = {
  sources: ["utm_source"],
  mediums: ["utm_medium"],
  campaigns: ["utm_campaign"],
  combinations: ["utm_source", "utm_medium", "utm_campaign"],
} as const;
type Grouping = keyof typeof dimensions;
type Counts = { visits: number; redirectAttempts: number; clicks: number };
type Group = Counts & { value: string | null };
type Summary = {
  sources: Group[];
  mediums: Group[];
  campaigns: Group[];
  combinations: (Counts & {
    utmSource: string | null;
    utmMedium: string | null;
    utmCampaign: string | null;
  })[];
};

export default function DownloadAttribution({ summary }: { summary?: Summary }) {
  const [grouping, setGrouping] = useState<Grouping>("combinations");
  const columns = dimensions[grouping];
  const rows = !summary ? [] : grouping === "combinations"
    ? summary.combinations.map(row => ({
      ...row, values: [row.utmSource, row.utmMedium, row.utmCampaign],
    }))
    : summary[grouping].map(row => ({ ...row, values: [row.value] }));
  return (
    <section
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
      aria-labelledby="download-attribution-heading"
    >
      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 id="download-attribution-heading" className="text-lg font-semibold text-[#004f7b]">
            Campaign breakdown
          </h2>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600">
            Link opens, redirect attempts and store clicks for the selected period,
            grouped by tags from the opened download URL. Missing tags and activity
            recorded before campaign tracking appear as (not set).
          </p>
        </div>
        <div className="flex shrink-0 flex-col gap-2">
          <label htmlFor="download-attribution-group" className="text-sm font-medium text-slate-700">
            Group by
          </label>
          <select
            id="download-attribution-group"
            className="max-w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-[#007bc2]"
            value={grouping}
            onChange={event => setGrouping(event.target.value as Grouping)}
          >
            <option value="combinations">Source + medium + campaign</option>
            <option value="sources">utm_source</option>
            <option value="mediums">utm_medium</option>
            <option value="campaigns">utm_campaign</option>
          </select>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Download campaign activity for the selected report period</caption>
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              {columns.map(column => <th key={column} scope="col" className="px-5 py-3">{column}</th>)}
              <th scope="col" className="whitespace-nowrap px-5 py-3">Opens</th>
              <th scope="col" className="whitespace-nowrap px-5 py-3">Redirect attempts</th>
              <th scope="col" className="whitespace-nowrap px-5 py-3">Store clicks</th>
            </tr>
          </thead>
          <tbody>
            {rows.length ? rows.map(row => (
              <tr key={JSON.stringify(row.values)} className="border-t border-slate-100">
                {row.values.map((value, index) => (
                  <td key={columns[index]} className="max-w-[240px] break-words px-5 py-4 [overflow-wrap:anywhere]">
                    {value === null ? <span className="text-slate-500">(not set)</span> : value}
                  </td>
                ))}
                <td className="px-5 py-4">{row.visits.toLocaleString()}</td>
                <td className="px-5 py-4">{row.redirectAttempts.toLocaleString()}</td>
                <td className="px-5 py-4">{row.clicks.toLocaleString()}</td>
              </tr>
            )) : (
              <tr><td colSpan={columns.length + 3} className="px-5 py-6 text-slate-600">
                {summary ? "No campaign activity was recorded in this period." : "Campaign data is not available yet. Refresh the report shortly."}
              </td></tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
