
import { useState } from 'react';
import { useErrorStore } from '../../stores/errorStore';
import { MachineMttrChart } from './MachineMttrChart';

export interface IgetMTTRfromLast7Days {
  machine_name: string;
  mttrFromlastDays: number[];
}

const toISODate = (value: string): string | null => {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);

  if (!match) return null;

  const [, day, month, year] = match;
  const date = new Date(Date.UTC(+year, +month - 1, +day));

  if (
    date.getUTCDate() !== +day ||
    date.getUTCMonth() !== +month - 1 ||
    date.getUTCFullYear() !== +year
  ) {
    return null;
  }

  return `${year}-${month}-${day}`;
};

const getYesterday = () => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
};

const Mttr = () => {
  const [lastDate, setLastDate] = useState(getYesterday);

  const [mttrFromLast7Days, setMttrFromLast7Days] =
    useState<IgetMTTRfromLast7Days[]>([]);

  const isLoading = useErrorStore(state => state.isLoading);
  const setIsLoading = useErrorStore(state => state.setIsLoading);
  const setServerMessage = useErrorStore(state => state.setServerMessage);

  const fetchMttr = async () => {
    const lastDateISO = toISODate(lastDate);

    if (!lastDateISO) {
      setServerMessage('Please enter a valid date in dd/mm/yyyy format.');
      return;
    }

    setIsLoading(true);
    setServerMessage('');

    try {
      const params = new URLSearchParams({
        lastDate: lastDateISO,
      });

      const res = await fetch(`/api/dashboard/mttr?${params}`);

      if (res.status === 401 || res.status === 403) {
        window.location.href = '/auth';
        return;
      }

      if (!res.ok) {
        throw new Error(`Server error: ${res.status}`);
      }

      const data: {
        message: string;
        mttrFromLast7Days: IgetMTTRfromLast7Days[];
      } = await res.json();

      if (!Array.isArray(data.mttrFromLast7Days)) {
        throw new Error('Invalid dashboard response.');
      }

      setMttrFromLast7Days(data.mttrFromLast7Days);
      setServerMessage(data.message ?? '');

    } catch (error) {
      setServerMessage('Error fetching MTTR data.');
      console.error('Error fetching MTTR:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full space-y-8">

      {/* Date selector */}
      <div className="m-10 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end">

          <div className="flex-1">
            <label
              htmlFor="finalDate"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Last day to calculate
            </label>

            <input
              id="finalDate"
              type="text"
              inputMode="numeric"
              placeholder="dd/mm/yyyy"
              maxLength={10}
              value={lastDate}
              onChange={e => setLastDate(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-slate-800 outline-none transition-all placeholder:text-slate-400 hover:border-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
            />
          </div>

          <button
            onClick={fetchMttr}
            disabled={isLoading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-3 font-semibold text-white shadow-md shadow-blue-200 transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-300 active:translate-y-0 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {isLoading ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                Loading...
              </>
            ) : (
              <>
                <span>↻</span>
                Update dashboard
              </>
            )}
          </button>

        </div>
      </div>

      {/* Charts */}
      {mttrFromLast7Days.length > 0 && (
        <section className="m-12 space-y-5">

          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-800">
                Machine performance
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Mean time to repair across your production equipment.
              </p>
            </div>

            <span className="w-fit rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              Last 7 days
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            {mttrFromLast7Days.map(machine => (
              <MachineMttrChart
                key={machine.machine_name}
                machine={machine}
              />
            ))}
          </div>

        </section>
      )}

      {/* Empty state */}
      {!isLoading && mttrFromLast7Days.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
          <div className="mb-3 text-3xl">📊</div>

          <h3 className="font-semibold text-slate-700">
            No performance data yet
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Select a date and update the dashboard to visualize machine performance.
          </p>
        </div>
      )}

    </div>
  );
};

export default Mttr;
