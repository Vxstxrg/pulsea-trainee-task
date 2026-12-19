import { useEffect, useState } from "react";
import { ClientCard } from "../components/ClientCard";
import { ClientList } from "../components/ClientList";
import { clients as mockClients, plans } from "../mocks/data";
import type { Client } from "../types";

const STORAGE_KEY = "pulsea-reception-clients";

function loadClients(): Client[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) as Client[] : mockClients;
  } catch {
    return mockClients;
  }
}

export function ReceptionPage() {
  const [clients, setClients] = useState<Client[]>(loadClients);
  const [selectedClientId, setSelectedClientId] = useState<number | null>(mockClients[0]?.id ?? null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(clients));
  }, [clients]);

  const selectedClient = clients.find((client) => client.id === selectedClientId) ?? null;

  const updateSelectedClient = (updater: (client: Client) => Client) => {
    setClients((current) => {
      const updated = current.map((client) =>
        client.id === selectedClientId ? updater(client) : client
      );

      // Сохраняем сразу, а не ждём следующего рендера useEffect.
      // Это гарантирует сохранение абонемента при быстрой смене или перезагрузке.
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  return (
    <main className="min-h-screen bg-[#f4f6f8] px-3 py-5 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-[1180px]">
        <header className="mb-5 flex items-end justify-between sm:mb-6">
          <div>
            <p className="mb-1 text-xs font-bold uppercase tracking-[0.14em] text-slate-400">Pulsea</p>
            <h1 className="text-2xl font-bold text-slate-900 sm:text-[32px]">Ресепшен</h1>
          </div>
          <p className="hidden text-sm text-slate-500 sm:block">
            Сегодня, {new Date().toLocaleDateString("ru-RU", { day: "numeric", month: "long" })}
          </p>
        </header>

        <div className="grid items-start gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">
          <ClientList
            clients={clients}
            selectedClientId={selectedClientId}
            onSelectClient={setSelectedClientId}
          />
          {selectedClient ? (
            <ClientCard
              key={selectedClient.id}
              client={selectedClient}
              plans={plans}
              onUpdateClient={updateSelectedClient}
            />
          ) : (
            <section className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 shadow-sm">
              Выберите клиента из списка
            </section>
          )}

        </div>
      </div>
    </main>
  );
}
