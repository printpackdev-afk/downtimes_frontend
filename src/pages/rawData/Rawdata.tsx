import {  useEffect, useState } from "react"
import { Loader } from "../../components/Loader/Loader"
import { ResumeTable } from "./ResumeTable"
import type { IDowntimeDB } from "../../interfaces"
import { fetchDowntimes } from "../dailyTracking/components/fetchResources"

export const RawData=()=>{
  const [list,setList]=useState<IDowntimeDB[]>([])
  const [isLoading,setIsLoading]=useState(true)
  const [serverMessage,setServerMessage]=useState("")
  
  useEffect(()=>{
    fetchDowntimes(setIsLoading,setServerMessage,setList,false);
  },[])

  return <>

    <div className="mt-24 mx-10">
      {isLoading?<Loader/>:""}
      <span>{serverMessage}</span>
      <ResumeTable list={list} />
    </div>
  </>
}