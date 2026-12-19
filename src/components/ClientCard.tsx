import { useState } from 'react';
import type { Client, Plan } from '../types';

interface ClientCardProps {
  client: Client;
  plans: Plan[];
  onUpdateClient: (updater: (client: Client) => Client) => void;
}

function getToday() {
  const date = new Date();
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60_000).toISOString().split('T')[0];
}

function formatDate(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
}

function isMembershipActive(client: Client, today: string) {
  const membership = client.membership;
  if (!membership) return false;
  if (membership.endDate < today) return false;
  if (membership.visitsLeft === 0) return false;
  return true;
}

export function ClientCard({ client, plans, onUpdateClient }: ClientCardProps) {
  const [selectedPlanId, setSelectedPlanId] = useState(plans[0]?.id ?? 1);
  const membership = client.membership;
  const plan = membership ? plans.find((item) => item.id === membership.planId) : null;
  const today = getToday();

  let status = 'Нет абонемента';
  let statusClass = 'bg-slate-100 text-slate-600';
  let isActive = false;

  if (membership) {
    if (membership.endDate < today) {
      status = 'Истёк';
    } else if (membership.visitsLeft === 0) {
      status = 'Занятия закончились';
      statusClass = 'bg-amber-100 text-amber-700';
    } else {
      status = 'Активен';
      statusClass = 'bg-emerald-100 text-emerald-700';
      isActive = true;
    }
  }

  const markVisit = () => {
    onUpdateClient((current) => {
      if (!isMembershipActive(current, today) || !current.membership) return current;
      return {
        ...current,
        membership: current.membership.visitsLeft === null
          ? current.membership
          : { ...current.membership, visitsLeft: Math.max(0, current.membership.visitsLeft - 1) },
        visits: [today, ...current.visits],
      };
    });
  };

  const removeVisit = (visitToRemove: string, occurrenceIndex: number) => {
    onUpdateClient((current) => {
      let seen = 0;
      const visitIndex = current.visits.findIndex((visit) => {
        if (visit !== visitToRemove) return false;
        if (seen === occurrenceIndex) return true;
        seen += 1;
        return false;
      });

      if (visitIndex === -1) return current;

      const membershipPlan = current.membership
        ? plans.find((item) => item.id === current.membership?.planId)
        : null;
      const canRestoreVisit = current.membership?.visitsLeft !== null
        && current.membership !== null
        && membershipPlan?.visits != null;

      return {
        ...current,
        membership: canRestoreVisit && current.membership
          ? {
              ...current.membership,
              visitsLeft: Math.min(
                membershipPlan.visits as number,
                (current.membership.visitsLeft ?? 0) + 1,
              ),
            }
          : current.membership,
        visits: current.visits.filter((_, index) => index !== visitIndex),
      };
    });
  };

  const sellMembership = () => {
    if (isActive) return;
    const selectedPlan = plans.find((item) => item.id === selectedPlanId);
    if (!selectedPlan) return;

    const endDate = new Date(`${today}T12:00:00`);
    endDate.setDate(endDate.getDate() + selectedPlan.days);
    const endDateValue = `${endDate.getFullYear()}-${String(endDate.getMonth() + 1).padStart(2, '0')}-${String(endDate.getDate()).padStart(2, '0')}`;

    onUpdateClient((current) => ({
      ...current,
      membership: { planId: selectedPlan.id, endDate: endDateValue, visitsLeft: selectedPlan.visits },
    }));
  };

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <header className="flex items-start justify-between border-b border-slate-100 px-4 py-5 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-indigo-50 font-bold text-indigo-600">
            {client.name.split(' ').map((part) => part[0]).join('').slice(0, 2)}
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 sm:text-xl">{client.name}</h2>
            <p className="mt-1 text-sm text-slate-500">{client.phone}</p>
          </div>
        </div>
        <span className={`ml-2 rounded-full px-3 py-1.5 text-xs font-bold ${statusClass}`}>{status}</span>
      </header>

      <div className="p-4 sm:p-6">
        <dl className="grid gap-3 sm:grid-cols-3">
          <div className="min-h-20 rounded-xl border border-slate-100 bg-slate-50 p-4">
            <dt className="mb-2 text-xs text-slate-400">Тариф</dt>
            <dd className="font-bold text-slate-800">{plan?.title ?? 'Нет абонемента'}</dd>
          </div>
          <div className="min-h-20 rounded-xl border border-slate-100 bg-slate-50 p-4">
            <dt className="mb-2 text-xs text-slate-400">Дата окончания</dt>
            <dd className="font-bold text-slate-800">{membership ? formatDate(membership.endDate) : '—'}</dd>
          </div>
          <div className="min-h-20 rounded-xl border border-slate-100 bg-slate-50 p-4">
            <dt className="mb-2 text-xs text-slate-400">Остаток занятий</dt>
            <dd className="font-bold text-slate-800">{!membership ? '—' : membership.visitsLeft === null ? 'Безлимит' : membership.visitsLeft}</dd>
          </div>
        </dl>

        <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(220px,1fr)_320px]">
          <section className="rounded-xl border border-slate-100 p-4" aria-labelledby="check-in-title">
            <h3 id="check-in-title" className="mb-3 text-sm font-bold text-slate-800">Посещение</h3>
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" disabled={!isActive} onClick={markVisit} className="h-11 rounded-lg bg-indigo-600 px-5 text-sm font-bold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400">Отметить посещение</button>
              {!isActive && <p className="text-xs text-slate-400">Нет активного абонемента</p>}
            </div>
          </section>

          {!isActive && (
            <section className="rounded-xl border border-slate-100 p-4" aria-labelledby="sale-title">
              <h3 id="sale-title" className="mb-3 text-sm font-bold text-slate-800">Продать абонемент</h3>
              <div className="grid gap-2">
                {plans.map((item) => (
                  <label key={item.id} className={`flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2.5 ${selectedPlanId === item.id ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200'}`}>
                    <span>
                      <input type="radio" name="plan" value={item.id} checked={selectedPlanId === item.id} onChange={() => setSelectedPlanId(item.id)} className="sr-only" />
                      <span className="block text-sm font-semibold text-slate-700">{item.title}</span>
                      <span className="text-xs text-slate-400">{item.visits ?? 'Без ограничений'} занятий · {item.days} дн.</span>
                    </span>
                    <span className="text-sm font-bold text-slate-700">{item.price.toLocaleString('ru-RU')} ₽</span>
                  </label>
                ))}
              </div>
              <button type="button" onClick={sellMembership} className="mt-3 h-11 w-full rounded-lg bg-indigo-600 text-sm font-bold text-white hover:bg-indigo-700">Продать</button>
            </section>
          )}
        </div>

        <section className="mt-5" aria-labelledby="history-title">
          <h3 id="history-title" className="mb-3 text-sm font-bold text-slate-800">История посещений</h3>
          {client.visits.length > 0 ? (
            <ul className="flex flex-col gap-2">
              {[...client.visits].sort((a, b) => b.localeCompare(a)).map((visit, index, sortedVisits) => {
                const occurrenceIndex = sortedVisits
                  .slice(0, index)
                  .filter((item) => item === visit).length;

                return (
                  <li key={`${visit}-${index}`} className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2.5 text-sm text-slate-600">
                    <span>{formatDate(visit)}</span>
                    <button
                      type="button"
                      onClick={() => removeVisit(visit, occurrenceIndex)}
                      className="shrink-0 rounded-md px-2 py-1 text-xs font-bold text-slate-500 transition hover:bg-red-50 hover:text-red-600"
                      aria-label={`Убрать посещение за ${formatDate(visit)}`}
                    >
                      Убрать
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : <p className="text-sm text-slate-400">Посещений пока нет</p>}
        </section>
      </div>
    </article>
  );
}
