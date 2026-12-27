
import { useMemo, useState } from "react";
import { useErrorStore } from "../../stores/errorStore";
import { ErrorMessage } from "../../components/ErrorMessage";

interface IDowntimePerMachine {
  machine_name: string;
  causes: {
    cause_name: string;
    minutes: number;
  }[];
}

// Convert dd/mm/yyyy into yyyy-mm-dd.
// Returns null when the date is invalid.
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

const formatMinutes = (minutes: number) => {
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;

  return hours > 0
    ? `${hours}h ${remaining}m`
    : `${remaining} min`;
};

const colors = [
  "bg-blue-500",
  "bg-violet-500",
  "bg-amber-500",
  "bg-rose-500",
  "bg-emerald-500",
  "bg-cyan-500",
  "bg-orange-500",
];

const Dashboard = () => {
  const [downtimesPerMachine, setDowntimesPerMachine] =
    useState<IDowntimePerMachine[] | null>(null);

  const [initialDate, setInitialDate] = useState("01/12/2026");
  const [finalDate, setFinalDate] = useState("31/12/2026");

  // Subscribe to Zustand instead of reading getState() during render.
  const isLoading = useErrorStore(state => state.isLoading);
  const setIsLoading = useErrorStore(state => state.setIsLoading);
  const setServerMessage = useErrorStore(
    state => state.setServerMessage
  );

  const fetchDowntimesPerMachine = async () => {
    const initialISO = toISODate(initialDate);
    const finalISO = toISODate(finalDate);

    if (!initialISO || !finalISO) {
      setServerMessage("Please enter valid dates in dd/mm/yyyy format.");
      return;
    }

    if (initialISO > finalISO) {
      setServerMessage("Initial date cannot be after final date.");
      return;
    }

    setIsLoading(true);
    setServerMessage("");

    try {
      const params = new URLSearchParams({
        initialDate: initialISO,
        finalDate: finalISO,
      });

      const res = await fetch(`/api/dashboard/?${params}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (res.status === 401 || res.status === 403) {
        window.location.href = "/auth";
        return;
      }

      if (!res.ok) {
        throw new Error(`Server error: ${res.status}`);
      }

      const data = await res.json();

      if (!Array.isArray(data.downtimesPerMachine)) {
        throw new Error("Invalid dashboard response.");
      }

      setDowntimesPerMachine(data.downtimesPerMachine);
      setServerMessage(data.message ?? "");
    } catch (error) {
      setServerMessage("Error fetching downtimes.");
      console.error("Error fetching downtimes:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Calculate dashboard statistics from fetched data.
  const stats = useMemo(() => {
    if (!downtimesPerMachine) return null;

    const totalMinutes = downtimesPerMachine.reduce(
      (total, machine) =>
        total +
        machine.causes.reduce(
          (sum, cause) => sum + Number(cause.minutes || 0),
          0
        ),
      0
    );

    const causes = [
      ...new Set(
        downtimesPerMachine.flatMap(machine =>
          machine.causes.map(cause => cause.cause_name)
        )
      ),
    ];

    const maxMinutes = Math.max(
      1,
      ...downtimesPerMachine.map(machine =>
        machine.causes.reduce(
          (sum, cause) => sum + Number(cause.minutes || 0),
          0
        )
      )
    );

    return {
      totalMinutes,
      causes,
      maxMinutes,
      machineCount: downtimesPerMachine.length,
    };
  }, [downtimesPerMachine]);

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-7">

        {/* Header */}
        <header>
          <h1 className="mx-14 text-3xl font-bold text-slate-800 mt-1">
            Dashboard
          </h1>
        </header>

        <ErrorMessage />

        {/* Date filters */}
        <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <h2 className="font-semibold text-slate-800 mb-4">
            Reporting period dd/mm/yyyy
          </h2>

          <div className="flex flex-col sm:flex-row gap-4 items-end">
            <div className="flex-1 w-full">
              <label htmlFor="initialDate" className="block text-sm font-medium text-slate-600 mb-2">
                Initial date
              </label>
              <input
                id="initialDate"
                type="text"
                inputMode="numeric"
                placeholder="dd/mm/yyyy"
                maxLength={10}
                value={initialDate}
                onChange={e => setInitialDate(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-800 outline-none transition-all focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              />
            </div>

            <div className="flex-1 w-full">
              <label htmlFor="finalDate" className="block text-sm font-medium text-slate-600 mb-2">
                Final date
              </label>
              <input
                id="finalDate"
                type="text"
                inputMode="numeric"
                placeholder="dd/mm/yyyy"
                maxLength={10}
                value={finalDate}
                onChange={e => setFinalDate(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-800 outline-none transition-all focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              />
            </div>

            <button
              onClick={fetchDowntimesPerMachine}
              disabled={isLoading}
              className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-3 font-semibold text-white shadow-md shadow-blue-200 transition-all duration-200 hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-300 hover:-translate-y-0.5 active:translate-y-0 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
            >
              {isLoading ? (
                <>
                  <span className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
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
        </section>

        {/* Initial state */}
        {downtimesPerMachine === null && (
          <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-white p-12 text-center">
            <div className="text-4xl mb-3">📊</div>
            <h3 className="text-lg font-semibold text-slate-700">
              Your dashboard is waiting
            </h3>
            <p className="text-slate-400 mt-2">
              Select a reporting period and update the dashboard.
            </p>
          </div>
        )}

        {/* Dashboard data */}
        {downtimesPerMachine !== null && stats && (
          <>
            {downtimesPerMachine.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
                <div className="text-4xl mb-3">✓</div>
                <h3 className="font-semibold text-slate-700">
                  No machines found
                </h3>
                <p className="text-slate-400 mt-2">
                  No downtime data was returned for this period.
                </p>
              </div>
            ) : (
              <>
                {/* Summary cards */}
                <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">

                  <div className="rounded-2xl bg-linear-to-br from-blue-600 to-blue-800 p-6 text-white shadow-lg">
                    <p className="text-sm text-blue-100 font-medium">
                      Total downtime
                    </p>
                    <p className="text-3xl font-bold mt-3">
                      {formatMinutes(stats.totalMinutes)}
                    </p>
                    <p className="text-xs text-blue-200 mt-2">
                      Accumulated downtime
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
                    <p className="text-sm text-slate-500 font-medium">
                      Machines
                    </p>
                    <p className="text-3xl font-bold text-slate-800 mt-3">
                      {stats.machineCount}
                    </p>
                    <p className="text-xs text-slate-400 mt-2">
                      Machines returned by the query
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
                    <p className="text-sm text-slate-500 font-medium">
                      Downtime causes
                    </p>
                    <p className="text-3xl font-bold text-slate-800 mt-3">
                      {stats.causes.length}
                    </p>
                    <p className="text-xs text-slate-400 mt-2">
                      Different recorded causes
                    </p>
                  </div>

                </section>

                {/* Machine downtime chart */}
                <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 shadow-sm">
                  <div className="mb-6">
                    <h2 className="text-xl font-bold text-slate-800">
                      Downtime by machine
                    </h2>
                    <p className="text-sm text-slate-400 mt-1">
                      Accumulated minutes, separated by cause.
                    </p>
                  </div>

                  {/* Legend */}
                  <div className="flex flex-wrap gap-4 mb-6">
                    {stats.causes.map((cause, index) => (
                      <div key={cause} className="flex items-center gap-2 text-xs text-slate-600">
                        <span className={`w-3 h-3 rounded-sm ${colors[index % colors.length]}`} />
                        {cause}
                      </div>
                    ))}
                  </div>

                  <div className="space-y-6">
                    {downtimesPerMachine.map((machine, index) => {
                      const total = machine.causes.reduce(
                        (sum, cause) => sum + Number(cause.minutes || 0),
                        0
                      );

                      return (
                        <div key={`${machine.machine_name}-${index}`}>
                          <div className="flex justify-between items-center mb-2 gap-3">
                            <span className="font-semibold text-sm text-slate-700">
                              {machine.machine_name}
                            </span>
                            <span className="text-sm font-bold text-slate-800 whitespace-nowrap">
                              {formatMinutes(total)}
                            </span>
                          </div>

                          <div className="flex h-7 w-full overflow-hidden rounded-lg bg-slate-100">
                            {machine.causes.map(cause => {
                              const colorIndex = stats.causes.indexOf(cause.cause_name);
                              const width = (Number(cause.minutes) / stats.maxMinutes) * 100;

                              if (!cause.minutes) return null;

                              return (
                                <div
                                  key={cause.cause_name}
                                  title={`${cause.cause_name}: ${formatMinutes(cause.minutes)}`}
                                  className={`${colors[colorIndex % colors.length]} transition-all duration-500 hover:brightness-110`}
                                  style={{ width: `${width}%` }}
                                />
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* Detailed breakdown */}
                <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 shadow-sm">
                  <h2 className="text-xl font-bold text-slate-800 mb-1">
                    Downtime breakdown
                  </h2>
                  <p className="text-sm text-slate-400 mb-6">
                    Minutes accumulated by machine and cause.
                  </p>

                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500">
                          <th className="py-3 pr-4">Machine</th>
                          <th className="py-3 pr-4">Cause</th>
                          <th className="py-3 text-right">Minutes</th>
                          <th className="py-3 text-right">Duration</th>
                        </tr>
                      </thead>
                      <tbody>
                        {downtimesPerMachine.flatMap((machine, index) =>
                          machine.causes.map((cause, causeIndex) => (
                            <tr
                              key={`${index}-${causeIndex}`}
                              className="border-b border-slate-100 hover:bg-slate-50 transition-colors"
                            >
                              <td className="py-4 pr-4 font-medium text-slate-700">
                                {causeIndex === 0 ? machine.machine_name : ""}
                              </td>
                              <td className="py-4 pr-4 text-slate-600">
                                {cause.cause_name}
                              </td>
                              <td className="py-4 text-right font-semibold text-slate-700">
                                {Number(cause.minutes).toLocaleString("es-MX")}
                              </td>
                              <td className="py-4 text-right text-slate-500 whitespace-nowrap">
                                {formatMinutes(cause.minutes)}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
