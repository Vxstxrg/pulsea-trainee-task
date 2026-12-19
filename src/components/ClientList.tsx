import { useState } from "react";
import type { Client } from "../types";

interface ClientListProps {
  clients: Client[];
  selectedClientId: number | null;
  onSelectClient: (id: number) => void;
}

export function ClientList({ clients, selectedClientId, onSelectClient }: ClientListProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const query = searchQuery.trim().toLowerCase();
  const phoneQuery = query.replace(/\D/g, "");

  const filteredClients = clients.filter((client) => {
    if (!query) return true;
    return client.name.toLowerCase().includes(query)
      || (phoneQuery.length > 0 && client.phone.replace(/\D/g, "").includes(phoneQuery));
  });

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm" aria-label="Список клиентов">
      <div className="border-b border-slate-100 p-4 sm:p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Клиенты</h2>
          <span className="grid h-8 min-w-8 place-items-center rounded-full bg-slate-100 px-2 text-xs text-slate-500">
            {filteredClients.length}
          </span>
        </div>
        <label className="relative block">
          <span className="sr-only">Поиск по имени или телефону</span>
          <svg className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
          </svg>
          <input
            type="search"
            placeholder="Поиск по имени или телефону"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            className="h-11 w-full rounded-lg border border-slate-200 pl-10 pr-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-3 focus:ring-indigo-100"
          />
        </label>
      </div>

      <ul className="max-h-[220px] space-y-1 overflow-y-auto p-2 lg:max-h-[520px]">
        {filteredClients.map((client) => (
          <li key={client.id}>
            <button
              type="button"
              onClick={() => onSelectClient(client.id)}
              className={`flex w-full flex-col rounded-lg px-3 py-3 text-left transition ${selectedClientId === client.id ? "bg-indigo-50 ring-1 ring-inset ring-indigo-100" : "hover:bg-indigo-50/70 hover:ring-1 hover:ring-inset hover:ring-indigo-100"}`}
              aria-current={selectedClientId === client.id ? "true" : undefined}
            >
              <span className="mb-1 text-sm font-semibold text-slate-800">{client.name}</span>
              <span className="text-xs text-slate-500">{client.phone}</span>
            </button>
          </li>
        ))}
        {filteredClients.length === 0 && (
          <li className="py-8 text-center text-sm text-slate-400">Клиенты не найдены</li>
        )}
      </ul>
    </section>
  );
}
