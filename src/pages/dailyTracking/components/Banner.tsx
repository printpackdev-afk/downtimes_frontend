import { useState } from 'react';
import type {
  IDowntimeCause,
  IMachine,
  IDowntimeDB,
} from '../../../interfaces';
import { useErrorStore } from '../../../stores/errorStore';

interface HeaderProps {
  machines: IMachine[];
  downtimeCauses: IDowntimeCause[];
  setList: React.Dispatch<React.SetStateAction<IDowntimeDB[]>>;
}

export const Banner: React.FC<HeaderProps> = ({
  setList,
  machines,
  downtimeCauses,
}) => {
  const [newActivity, setNewActivity] = useState<{
    machine_id: string|null;
    cause_id: number|null;
  }>({
    machine_id: null,
    cause_id: null,
  });

  const machine_id =
  newActivity.machine_id ?? machines[0]?.machine_id ?? "";

  const cause_id =
    newActivity.cause_id ?? downtimeCauses[0]?.cause_id ?? 0;

  const {setIsLoading, setServerMessage } = useErrorStore();


  

  function updateMachine(value: string) {
    setNewActivity((prev) => ({ ...prev, machine_id: value }));
  }

  function updateCause(value: number) {
    setNewActivity((prev) => ({ ...prev, cause_id: value }));
  }

  const getNameFromStorage = () => {
    try {
      const storedName = localStorage.getItem('name');
      if (!storedName) return '';
      const parsedName = JSON.parse(storedName);
      return parsedName || '';
    } catch (error) {
      console.error('Error parsing name from localStorage:', error);
      return '';
    }
  };

  const initialName = getNameFromStorage();

  function startNewDowntime(machine_id:string,cause_id:number) {
    const started_at = new Date();
    const newDowntime: IDowntimeDB = {
      started_at,
      finished_at: null,
      details: '',
      machine_id,
      cause_id,
      machine_name: '',
      cause_description: '',
      downtime_id: null,
    };

    console.log(newDowntime)
  
    setIsLoading(true)
    setServerMessage("")

  fetch("/api/downtimes", {
    method: 'POST',
    body: JSON.stringify({newDowntime}),
    headers: {
      'Content-Type': 'application/json',
    },
  })
    .then((res) => {
      if (res.status === 401 || res.status == 403) {
        window.location.href = '/auth';
      }
      return res.json();
    })
    .then((data) => {

      console.log({data});
      if (data.downtimes) setList(data.downtimes);
      if (data.message) setServerMessage(data.message);
    })
    .catch((error) => {
      setServerMessage("Error adding downtime")
      console.error(`Error adding activities: ${error}`);
    })
    .finally(() => {
      setIsLoading(false)
    });
  }

  return (
    <div className="mb-6 rounded-2xl bg-linear-to-br from-slate-50 to-slate-100 p-4 shadow-sm ring-1 ring-slate-200 sm:p-5">
      {/* Header row */}
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate text-base font-semibold text-slate-800 sm:text-lg">
            {initialName ? `Welcome, ${initialName}` : 'Welcome!'}
          </h2>
        </div>
      </div>

      {/* Form controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
        <div className="flex flex-1 flex-col gap-2 sm:flex-row">
          {/* Machine select */}
          <label className="flex flex-1 flex-col gap-1">
            <span className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
              Machine
            </span>
            <select
              onChange={(e) => updateMachine(e.target.value)}
              value={machine_id}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
            >
              {machines.map((option) => (
                <option key={option.machine_id} value={option.machine_id}>
                  {option.name}
                </option>
              ))}
            </select>
          </label>

          {/* Cause select */}

          <label className="flex flex-1 flex-col gap-1">
            <span className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
              Cause
            </span>
            <select
              onChange={(e) => updateCause(Number(e.target.value))}
              value={cause_id}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
            >
              {downtimeCauses.map((option) => (
                <option key={option.cause_id} value={option.cause_id}>
                  {option.cause_id}. {option.description}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Start button */}
        <button
          onClick={()=>startNewDowntime(machine_id,cause_id)}
          className="flex items-center justify-center gap-2 rounded-lg bg-linear-to-r from-blue-500 to-purple-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md transition-all duration-200 hover:from-blue-600 hover:to-purple-700 hover:shadow-lg active:scale-95 active:shadow-inner sm:self-end"
        >
          <span className="text-base leading-none">+</span>
          <span>Start Activity</span>
        </button>
      </div>

      {/* Clear button */}
      <button
        onClick={() => {
          if (
            window.confirm(
              'Are you sure you want to clear all activities? This action cannot be undone.',
            )
          ) {
            setList([]);
          }
        }}
        className="mt-3 w-full rounded-lg bg-red-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-red-600 hover:shadow-md active:scale-95 sm:w-auto sm:self-end"
      >
        Clear activities
      </button>
    </div>
  );
};