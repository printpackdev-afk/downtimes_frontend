import type { IDowntimeDB } from '../../../interfaces';
import { useErrorStore } from '../../../stores/errorStore';

export const fetchDowntimes = async (
  setList: React.Dispatch<React.SetStateAction<IDowntimeDB[]>>
) => {

  const {
    setIsLoading,
    setServerMessage
  } = useErrorStore.getState();

  setIsLoading(true);

  try {
    await fetch('/api/downtimes', {
      method: 'GET',
      headers: {
      'Content-Type': 'application/json',
      // Add authentication headers if needed:
      // 'Authorization': `Bearer ${token}`
    },
    })
    .then(res => {
      if (!res.ok) {
        console.log("res is not ok")
        window.location.href = '/auth';
        return;
      }    
      return res.json()
    })
    .then(data => {
      console.log(data)
      setList(data.downtimes);
      setServerMessage(data.message)
      localStorage.setItem('list', "");
      localStorage.setItem('name', "");
    })
    .catch(error => {
      console.error(`We couldn't close the session: ${error}`)
      setServerMessage("We couldn't close the session")
    })
    .finally(()=>{
      setIsLoading(false)
    })

  } catch (error) {
    console.error('Error fetching downtimes:', error);
    setServerMessage('Error fetching downtimes');
  } 
};