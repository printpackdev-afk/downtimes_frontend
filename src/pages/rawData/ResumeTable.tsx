import type { IDowntimeDB } from "../../interfaces";
import { HeadTable } from "./HeadTable";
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

interface ResumeTableProps {
  list: IDowntimeDB[];
}

export const ResumeTable: React.FC<ResumeTableProps> = ({ list }) => {
  const calculateDuration = (
    start: Date | string | null,
    end: Date | string | null
  ): string => {
    if (!start || !end) return "-";

    const startDate = start instanceof Date ? start : new Date(start);
    const endDate = end instanceof Date ? end : new Date(end);

    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) return "-";

    const durationMs = endDate.getTime() - startDate.getTime();
    if (durationMs < 0) return "-";

    const totalMinutes = Math.round(durationMs / 60000);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
  };

  //this function works fine
  function formatDate(date: Date | null) {
    if (!date) return '-';
    return new Date(date).toLocaleString('es-MX', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  }

  function shiftCalculator(date: Date | string | null): string {
    if (!date) return "Mañana";

    const d = new Date(date);
    if (isNaN(d.getTime())) return "Mañana"; // guard against invalid dates

    const hour = d.getHours();

    return hour >= 6 && hour < 18 ? "Mañana" : "Noche";
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-center">
        <HeadTable />
        <tbody className="resume-table divide-y divide-gray-200">
          {list
            .slice()
            .reverse()
            .map((item, i) => (
              <tr
                key={i}
                className={`transition-colors duration-150 ${
                  item.finished_at
                    ? "bg-green-50 hover:bg-green-100"
                    : "bg-white hover:bg-gray-50"
                }`}
              >
                <td className="px-4">
                  <span>{formatDate(item.started_at)}</span>
                </td>                
                <td className="px-4">
                  <span>{shiftCalculator(item.started_at)}</span>
                </td>                
                <td className="px-4">
                  <span>{item.machine_name}</span>
                </td>
                <td>
                  <span>{item.cause_description}</span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`text-sm font-medium ${
                      item.finished_at ? "text-green-600" : "text-gray-400"
                    }`}
                  >
                    {calculateDuration(item.started_at, item.finished_at)}
                  </span>
                </td>
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
};