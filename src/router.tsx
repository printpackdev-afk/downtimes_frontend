
import { createBrowserRouter} from "react-router";
import { Auth } from "./pages/auth/Auth";
import { LayoutPrivate } from "./layouts/Private";
import BasePage2 from "./pages/dailyTracking/BasePage2";
import { RawData } from "./pages/rawData/Rawdata";

export const router = createBrowserRouter([
  {
    path: "/auth",
    element:<Auth/>

  },
  {
    path: "/",
    element: <LayoutPrivate/>,
    errorElement:<BasePage2/>,
    children:[
      {
        index:true,
        element:<BasePage2/>
      },
      {
        path:"/raw_data",
        element:<RawData/>
      },
    
    ]
  },
  {
    path:"*",
    element:<BasePage2/>
  }
]);

