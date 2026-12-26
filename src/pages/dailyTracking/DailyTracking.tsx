import { useCallback, useEffect, useState } from 'react';
import { EditableTable } from './components/EditableTable';
import { Fish } from '../../components/Fish/Fish';
import { StatsFooter } from './components/StatsFooter';
import { Loader } from '../../components/Loader/Loader';
import type { IDowntimeCause, IMachine, IDowntimeDB } from '../../interfaces';
import { Navbar } from '../../components/Navbar';
import { PremiumComponents } from './components/PremiumComponents';
import { Banner } from './components/Banner';
import { useErrorStore } from '../../stores/errorStore';

const DailyTracking = () => {
  const { serverMessage, isLoading, setIsLoading, setServerMessage } = useErrorStore();

  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [list, setList] = useState<IDowntimeDB[]>([]);

  const [machines, setMachines] = useState<IMachine[]>([]);
  const [downtimeCauses, setDowntimeCauses] = useState<IDowntimeCause[]>([]);

  const getResourses = useCallback(() => {
    setIsLoading(true);
    setServerMessage('');
    fetch('/api/downtimes/resourses', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })
      .then((res) => {
        if (res.status==401||res.status==403) {
          window.location.href = '/auth';
        }
        return res.json();
      })
      .then((data) => {
        console.log(data.downtimes);
        setList(data.downtimes);
        setDowntimeCauses(data.downtimeCauses);
        setMachines(data.machines);
        setServerMessage(data.message);
      })
      .catch((error) => {
        console.error(`Error fetching activities: ${error}`);
        setServerMessage("Error fetching data");
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [setIsLoading, setServerMessage]);

  useEffect(() => {
    getResourses();
  }, [getResourses]);

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 to-indigo-100 p-6">
      <Fish />
      <Navbar isVisible={isVisible} setIsVisible={setIsVisible} />
      <div className="max-w-6xl mx-auto">
        <div className="mx-15">
          <span>{serverMessage}</span>
          {isLoading ? <Loader /> : ''}
        </div>
        {
          <Banner
            setList={setList}
            downtimeCauses={downtimeCauses}
            machines={machines}
          />
        }

        {/* Table Container */}
        <EditableTable
          list={list}
          setList={setList}
          machines={machines}
          downtimeCauses={downtimeCauses}
        />

        {/* Stats Footer */}
        <StatsFooter list={list} />

        <PremiumComponents list={list} setList={setList} />
      </div>
    </div>
  );
};

export default DailyTracking;
