
import type { IDowntimeDB} from "../../../interfaces";
import { Loader } from "../../../components/Loader/Loader";
import { useErrorStore } from "../../../stores/errorStore";


interface PremiumComponentsProps {
  list: IDowntimeDB[]; 
  setList: React.Dispatch<React.SetStateAction<IDowntimeDB[]>>;
}

export const PremiumComponents: React.FC<PremiumComponentsProps> = ({ 
  list, 
  setList
}) => {
  const { serverMessage, isLoading, setIsLoading, setServerMessage } = useErrorStore();

  function saveDowntimes() {
    setIsLoading(true)
    setServerMessage("")
    fetch('/api/downtimes', {
      method: 'PUT',
      body: JSON.stringify({ newDowntimes:list }),
      headers: {
      'Content-Type': 'application/json'
    },
    })
    .then(res => {
      if(res.status===401||res.status==403){
        window.location.href='/auth'
      }      
      console.log(res)
      return res.json()
    })
    .then(data => {
      setServerMessage(data.message);
      setList(data.downtimes);
    })
    .catch(error => {
      setServerMessage('Error saving activities')
      console.error('Error fetching activities:', error);
    })
    .finally(()=>{
      setIsLoading(false)
    })
  }

  function Logout (){
    setIsLoading(true)
    setServerMessage("")
    fetch('/api/login/logout', {
      method: 'GET',
      headers: {
      'Content-Type': 'application/json',
      // Add authentication headers if needed:
      // 'Authorization': `Bearer ${token}`
    },
    })
    .then(res => res.json())
    .then(data => {
      console.log(data)
      setServerMessage(data.message)
      localStorage.setItem('list', "");
      localStorage.setItem('name', "");
      if(data.ok==true){
        window.location.href = '/auth';
      }

    })
    .catch(error => {
      console.error(`We couldn't close the session: ${error}`)
      setServerMessage("We couldn't close the session")
    })
    .finally(()=>{
      setIsLoading(false)
    })

  }
return (
  <div className="flex  flex-col m-10 rounded-2xl items-center justify-center bg-linear-to-b from-gray-900 to-black text-center p-8">
    <div className="flex flex-col md:flex-row space-x-6 gap-4">
      <button
        onClick={saveDowntimes}
        disabled={isLoading}
        className="px-6 py-3 rounded-2xl font-semibold text-black bg-linear-to-r from-yellow-400 via-yellow-300 to-yellow-500 shadow-lg hover:shadow-yellow-500/40 transition transform hover:-translate-y-1 hover:scale-105"
      >{isLoading?<Loader/>:`Save downtimes`}
      </button>

      <button
        onClick={Logout}
        disabled={isLoading}
        className="px-6 py-3 rounded-2xl font-semibold text-black bg-linear-to-r from-yellow-500 via-yellow-400 to-yellow-300 shadow-lg hover:shadow-yellow-500/40 transition transform hover:-translate-y-1 hover:scale-105"
      >
        Log out
      </button>

      </div>
      <span
      className="text-white bg-black"
      >{isLoading?<Loader/>:
        serverMessage}</span>
  </div>
);

}
