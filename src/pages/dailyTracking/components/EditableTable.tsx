import type {
  IDowntimeCause,
  IDowntimeDB,
  IMachine,
} from '../../../interfaces';
import { saveDowntimes } from '../functions/saveDowntimes';
import { EditableDateTime } from './EditableDateTime';

/* export interface IDowntimeDB {
  downtime_id: string|null;
  machine_id: string;
  machine_name: string;
  cause_id: number;
  cause_description: string;
  started_at: Date;
  details: string | null;
  finished_at: Date | null;
} */

interface EditableTableProps {
  list: IDowntimeDB[];
  setList: React.Dispatch<React.SetStateAction<IDowntimeDB[]>>;
  downtimeCauses: IDowntimeCause[];
  machines: IMachine[];
}

export const EditableTable: React.FC<EditableTableProps> = ({
  list,
  setList,
  downtimeCauses,
  machines,
}) => {
  function updateMachine(index: number, value: string) {
    setList((prevList) =>
      prevList.map((item, i) =>
        i === index ? { ...item, machine_id: value } : item,
      ),
    );
  }

  function updateCause(index: number, value: number) {
    const cause = downtimeCauses.find((c) => c.cause_id === value);
    setList((prevList) =>
      prevList.map((item, i) =>
        i === index
          ? {
              ...item,
              cause_id: value,
              cause_description: cause?.description ?? '',
            }
          : item,
      ),
    );
  }

  function stopActivity(index: number) {
    const updatedList = list.map((item, i) =>
      i === index ? { ...item, finished_at: new Date() } : item,
    );

    setList(updatedList);

    saveDowntimes(updatedList, setList);
  }

  function updateItem(id: string | null, patch: Partial<IDowntimeDB>) {
    if (!patch) return;
    setList((prev) =>
      prev.map((it) => (it.downtime_id === id ? { ...it, ...patch } : it)),
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full table-fixed text-sm">
          <thead className="bg-linear-to-r from-gray-50 to-gray-100">
            <tr>
              <th className="w-[22%] px-2 py-3 text-left text-xs">Equipo</th>
              <th className="w-[18%] px-2 py-3 text-left text-xs">Evento</th>
              <th className="w-[35%] px-2 py-3 text-left text-xs">Actions</th>
              <th className="w-[25%] px-2 py-3 text-left text-xs">Started</th>
              <th className="w-[25%] px-2 py-3 text-left text-xs">Finished</th>
              <th className="w-[25%] px-2 py-3 text-left text-xs ">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {list.map((item, i) => (
              <tr
                key={i}
                className={`transition-colors duration-150 mx-14 ${
                  item.finished_at
                    ? 'bg-green-50 hover:bg-green-100'
                    : 'bg-white hover:bg-gray-50'
                }`}
              >
                <td className="px-4">
                  <select
                    onChange={(e) => updateMachine(i, e.target.value)}
                    value={item.machine_id}
                    className="w-16 max-w-18 text-xs border border-gray-300 rounded-md"
                  >
                    {machines.map((option) => (
                      <option key={option.machine_id} value={option.machine_id}>
                        {option.name}
                      </option>
                    ))}
                  </select>
                </td>

                <td className="px-2 py-3">
                  <select
                    onChange={(e) => updateCause(i, Number(e.target.value))}
                    value={item.cause_id}
                    className="w-18 text-xs border border-gray-300 rounded-md"
                  >
                    {downtimeCauses.map((option) => (
                      <option key={option.cause_id} value={option.cause_id}>
                        {option.cause_id}. {option.description}
                      </option>
                    ))}
                  </select>
                </td>

                <td className="px-2 py-2 text-xs rounded-md font-medium ">
                  <button
                    onClick={() => stopActivity(i)}
                    disabled={!!item.finished_at}
                    className={`px-4 py-2 rounded-md font-medium transition-all duration-200 ${
                      item.finished_at
                        ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                        : 'bg-red-500 hover:bg-red-600 text-white shadow-md hover:shadow-lg transform hover:-translate-y-0.5'
                    }`}
                  >
                    {item.finished_at ? 'Completed' : 'Stop Activity'}
                  </button>
                </td>
                <td className="px-2 py-3 text-xs whitespace-nowrap text-gray-600">
                  <EditableDateTime
                    value={item.started_at}
                    onChange={(next) =>
                      updateItem(item.downtime_id, { started_at: next })
                    }
                  />
                </td>
                <td className="px-2 py-3 text-xs whitespace-nowrap text-gray-600">
                  <EditableDateTime
                    value={item.finished_at}
                    onChange={(next) =>
                      updateItem(item.downtime_id, { finished_at: next })
                    }
                  />
                </td>
                <td className="px-2 py-2">
                  <textarea
                    value={item.details ?? ''}
                    onChange={(e) =>
                      updateItem(item.downtime_id, { details: e.target.value })
                    }
                    onBlur={(e) =>
                      updateItem(item.downtime_id, { details: e.target.value })
                    }
                    placeholder="Add details..."
                    rows={1}
                    className="w-full min-h-8 max-h-24 resize-y text-xs text-gray-600
                              border border-gray-300 rounded-md px-2 py-1
                              focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                              placeholder:text-gray-400 transition-colors duration-150
                              hover:border-gray-400"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="md:hidden space-y-3">
        {list.map((item, i) => (
          <div
            key={item.downtime_id}
            className={`rounded-xl border shadow-sm p-3 space-y-3 ${
              item.finished_at
                ? 'bg-green-50 border-green-200'
                : 'bg-white border-gray-200'
            }`}
          >
            {/* Machine and cause */}
            <div className="grid grid-cols-2 gap-2">
              <div className="min-w-0">
                <label className="text-xs font-semibold text-gray-500">
                  Equipo
                </label>

                <select
                  value={item.machine_id}
                  onChange={(e) => updateMachine(i, e.target.value)}
                  className="w-full mt-1 text-sm border border-gray-300 rounded-lg p-2 bg-white"
                >
                  {machines.map((option) => (
                    <option key={option.machine_id} value={option.machine_id}>
                      {option.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="min-w-0">
                <label className="text-xs font-semibold text-gray-500">
                  Evento
                </label>

                <select
                  value={item.cause_id}
                  onChange={(e) => updateCause(i, Number(e.target.value))}
                  className="w-full mt-1 text-sm border border-gray-300 rounded-lg p-2 bg-white"
                >
                  {downtimeCauses.map((option) => (
                    <option key={option.cause_id} value={option.cause_id}>
                      {option.cause_id}. {option.description}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Dates */}
            <div className="grid grid-cols-1 gap-3">
              <div>
                <label className="text-xs font-semibold text-gray-500">
                  Started
                </label>

                <div className="mt-1">
                  <EditableDateTime
                    value={item.started_at}
                    onChange={(next) =>
                      updateItem(item.downtime_id, { started_at: next })
                    }
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-500">
                  Finished
                </label>

                <div className="mt-1">
                  <EditableDateTime
                    value={item.finished_at}
                    onChange={(next) =>
                      updateItem(item.downtime_id, { finished_at: next })
                    }
                  />
                </div>
              </div>
            </div>

            {/* Details */}
            <div>
              <label className="text-xs font-semibold text-gray-500">
                Details
              </label>

              <textarea
                value={item.details ?? ''}
                onChange={(e) =>
                  updateItem(item.downtime_id, { details: e.target.value })
                }
                onBlur={(e) =>
                  updateItem(item.downtime_id, { details: e.target.value })
                }
                placeholder="Add details..."
                rows={2}
                className="w-full mt-1 min-h-12 resize-y text-sm text-gray-700
            border border-gray-300 rounded-lg px-3 py-2
            focus:outline-none focus:ring-2 focus:ring-blue-500
            hover:border-gray-400"
              />
            </div>

            {/* Action */}
            <button
              onClick={() => stopActivity(i)}
              disabled={!!item.finished_at}
              className={`w-full py-2.5 rounded-lg font-semibold text-sm
          transition-all duration-200 ${
            item.finished_at
              ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
              : 'bg-red-500 hover:bg-red-600 active:scale-[0.98] text-white shadow-sm'
          }`}
            >
              {item.finished_at ? '✓ Completed' : 'Stop Activity'}
            </button>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {list.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <svg
              className="w-16 h-16 mx-auto"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-600">
            No activities yet
          </h3>
          <p className="text-gray-500 mt-1">
            Start your first activity to begin tracking!
          </p>
        </div>
      )}
    </div>
  );
};
