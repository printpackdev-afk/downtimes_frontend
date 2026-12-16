import type { Ilist } from "../../../interfaces";
import { HeadTable } from "./HeadTable";

interface ResumeTableProps{
  list:Ilist[]
}

export const ResumeTable: React.FC<ResumeTableProps> = ({list}) => {
  // const getNameFromStorage = () => {
  //   try {
  //     const storedName = localStorage.getItem('name');
  //     if (!storedName) return "";
  //     const parsedName = JSON.parse(storedName);
  //     return parsedName || "";
  //   } catch (error) {
  //     console.error("Error parsing name from localStorage:", error);
  //     return "";
  //   }
  // };

  // const initialName = getNameFromStorage();
  // const formatHours = (date: Date | null): string => {
  //   if (!date) return "-";
  //   const hours = (date.getHours()).toString().padStart(2, "0");
  //   const minutes = date.getMinutes().toString().padStart(2, "0");
  //   return `${hours}:${minutes}`;
  // };
  // const formatDate = (date: Date | null): string => {
  //   if (!date) return "-";
  //   return date.toLocaleDateString('en-GB'); // Formats as DD/MM/YYYY
  // };
  
  // const shiftCalculation = (start: Date|null): string => {
  //   if(!start){
  //     return "nocturno"
  //   }
  //   const hours = start.getHours();
    
  //   if (hours >= 6 && hours < 18) {
  //     return "mañana";
  //   } else {
  //     return "nocturno";
  //   }
  // };
  const calculateDuration = (start: Date | null, end: Date | null): string => {
    if (!start || !end) return '-';
    
    const durationMs = end.getTime() - start.getTime();
    const durationMinutes = Math.round(durationMs / 60000);
    
    return `${durationMinutes}`;
  };
  

  return(
  <div className="overflow-x-auto">
    <table className="w-full text-center">
      <HeadTable/>
      <tbody className="resume-table divide-y divide-gray-200 ">
        {list.slice().reverse().map((item, i) => (
          <tr
            key={i}
            className={`transition-colors duration-150 ${
              item.finishedAt
                ? 'bg-green-50 hover:bg-green-100'
                : 'bg-white hover:bg-gray-50'
            }`}
          >
{/*             <td className="px-4">
              <span>{formatDate(item.startedAt)}</span>
            </td>                <td className="px-4">
              <span>{shiftCalculation(item.startedAt)}</span>
            </td>     */}        
            <td className="px-4">
              <span>{item.location}</span>
            </td>
            <td>
              <span>{item.description}</span>
            </td>    
            <td className="px-6 py-4 whitespace-nowrap">
              <span
                className={`text-sm font-medium ${
                  item.finishedAt ? 'text-green-600' : 'text-gray-400'
                }`}
              >
                {calculateDuration(item.startedAt, item.finishedAt)}
              </span>
            </td>        


{/*             <td className="px-6 py-4 whitespace-nowrap">
              {formatHours(item.startedAt)}
            </td>
            <td className="px-6 py-4 whitespace-nowrap">
              {formatHours(item.finishedAt)}
            </td> */}
    

          </tr>
        ))}
      </tbody>
    </table>
  </div>
  );
};
