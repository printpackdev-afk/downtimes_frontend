import { Loader } from "./Loader/Loader";

interface ErrorMessageProps {
  message: string;
  isLoading: boolean;
}

export const ErrorMessage:React.FC<ErrorMessageProps>=({message,isLoading})=>{
  return <>
    {
      isLoading?<Loader/>:
      <span>{message}</span>
    }
  </>
}