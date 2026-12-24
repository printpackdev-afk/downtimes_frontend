import type { IDowntimeCause, IMachine, IDowntimeDB } from '../../../interfaces';

interface HeaderProps {
  machines:IMachine[],
  downtimeCauses:IDowntimeCause[]
  setList: React.Dispatch<React.SetStateAction<IDowntimeDB[]>>;
}

export const Banner: React.FC<HeaderProps> = ({ setList,machines,downtimeCauses }) => {
  const getNameFromStorage = () => {
    try {
      const storedName = localStorage.getItem('name');
      if (!storedName) return "";
      const parsedName = JSON.parse(storedName);
      return parsedName || "";
    } catch (error) {
      console.error("Error parsing name from localStorage:", error);
      return "";
    }
  };

  const initialName = getNameFromStorage();

  function startNewDowntime() {
    const started_at = new Date();
    const newDowntime:IDowntimeDB = {
      started_at,
      finished_at: null,
      details: '',
      machine_id: machines[0].machine_id,
      cause_id: downtimeCauses[0].cause_id,
      machine_name:"",
      cause_description:"",
      downtime_id: null

    };
    setList((prevList) => [newDowntime,...prevList]);
  }
  return (
    <div className="flex items-center justify-between mb-8">
      <div>
        <h2 className="text-3xl font-bold text-gray-800 my-8">Activity Tracker</h2>
          <p className="text-gray-600 mt-1">
            {initialName ? `Welcome ${initialName}` : "Welcome!"}
          </p>
      </div>
      <button
        onClick={startNewDowntime}
        className="bg-gradient-to-r active:scale-85 active:shadow-inner active:from-blue-700 active:to-purple-800 from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold py-3 px-6 rounded-lg shadow-md hover:shadow-lg transition-all duration-200 transform hover:-translate-y-0.5 flex items-center space-x-2"
      >
        <span>+</span>
        <span>Start New Activity</span>
      </button>

      <button
        onClick={() => {
          if (window.confirm("Are you sure you want to clear all activities? This action cannot be undone.")) {
            setList([]);
          }
        }}
        className="bg-red-500 p-4 rounded-2xl font-bold hover:bg-red-600 text-black shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
      >
        <span>Clear activities</span>
      </button>
    </div>
  );
};
