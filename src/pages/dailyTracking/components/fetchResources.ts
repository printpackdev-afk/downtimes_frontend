import type { IDowntimeDB } from '../../../interfaces';

export const fetchDowntimes = (
  setIsLoading: React.Dispatch<React.SetStateAction<boolean>>,
  setServerMessage: React.Dispatch<React.SetStateAction<string>>,
  setList: React.Dispatch<React.SetStateAction<IDowntimeDB[]>>,
  onlyLast24Hours:boolean
) => {
  setIsLoading(true);
  setServerMessage('');
  const endpoint=onlyLast24Hours?'/api/downtimes/resourses':"/api/downtimes/"

  fetch(endpoint, {
    method: 'GET',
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
      setList(data.downtimes);
      setServerMessage(data.message);
    })
    .catch((error) => {
      console.error(`Error fetching activities: ${error}`);
      setServerMessage('Error fetching activities ');
    })
    .finally(() => {
      setIsLoading(false);
    });
};
