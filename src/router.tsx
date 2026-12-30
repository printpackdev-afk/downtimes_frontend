
import { createBrowserRouter} from "react-router";
import { Auth } from "./pages/auth/Auth";
import { LayoutPrivate } from "./layouts/Private";
import DailyTracking from "./pages/dailyTracking/DailyTracking";
import { RawData } from "./pages/rawData/Rawdata";
import Dashboard from "./pages/dashboard/Dashboard";
import Mttr from "./pages/mttr/mttr";

export const router = createBrowserRouter([
  {
    path: "/auth",
    element:<Auth/>

  },
  {
    path: "/",
    element: <LayoutPrivate/>,
    errorElement:<DailyTracking/>,
    children:[
      {
        index:true,
        element:<DailyTracking/>
      },
      {
        path:"/raw_data",
        element:<RawData/>
      },
      {
        path:"/dashboard",
        element:<Dashboard/>
      },
      {
        path:"/mttr",
        element:<Mttr/>
      },
    
    ]
  },
  {
    path:"*",
    element:<DailyTracking/>
  }
]);

