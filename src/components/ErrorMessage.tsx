import { useErrorStore } from "../stores/errorStore";
import { Loader } from "./Loader/Loader";

export const ErrorMessage=()=>{

    const {isLoading, serverMessage } = useErrorStore();

  return <>
    {
      isLoading?<Loader/>:
      <span>{serverMessage}</span>
    }
  </>
}