import type { IDowntimeDB } from '../../../interfaces';
import { useErrorStore } from '../../../stores/errorStore';

export function saveDowntimes(
  list: IDowntimeDB[],
  setList: React.Dispatch<React.SetStateAction<IDowntimeDB[]>>,
) {
  const { setIsLoading, setServerMessage } = useErrorStore.getState();
  setIsLoading(true);
  setServerMessage('');
  fetch('/api/downtimes', {
    method: 'PUT',
    body: JSON.stringify({ newDowntimes: list }),
    headers: {
      'Content-Type': 'application/json',
    },
  })
    .then((res) => {
      if (res.status === 401 || res.status == 403) {
        window.location.href = '/auth';
      }
      console.log(res);
      return res.json();
    })
    .then((data) => {
      setServerMessage(data.message);
      setList(data.downtimes);
    })
    .catch((error) => {
      setServerMessage('Error saving activities');
      console.error('Error fetching activities:', error);
    })
    .finally(() => {
      setIsLoading(false);
    });
}