import {  useEffect, useState } from "react"
import { Loader } from "../../components/Loader/Loader"
import { ResumeTable } from "./ResumeTable"
import type { IDowntimeDB } from "../../interfaces"
import { fetchDowntimes } from "../dailyTracking/functions/fetchDowntimes"
import { useErrorStore } from "../../stores/errorStore"

export const RawData=()=>{
  const [list,setList]=useState<IDowntimeDB[]>([])

  const {isLoading, serverMessage} = useErrorStore();
  
  useEffect(()=>{
    fetchDowntimes(
      setList)
  },[])

  return <>

    <div className="mt-24 mx-10">
      {isLoading?<Loader/>:""}
      <span>{serverMessage}</span>
      <ResumeTable list={list} />
    </div>
  </>
}