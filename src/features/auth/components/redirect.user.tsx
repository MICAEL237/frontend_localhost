import { Outlet, useNavigate } from "react-router";
import { useEffect, useState } from "react";
import type { UseType } from "../schemas/userType";
import CurrentUser from "../services/me.service";

const Redirect = () => {
  const [User, setUser] = useState<UseType>();
  // const userstore = userStore((state) => state.setUser)

  useEffect(() => {
    const Currentuser = async () => {
      const userApi = await CurrentUser();
      const user = await userApi.json()

      setUser(user.user);
      // userstore(user.user)
    };

    Currentuser();
  }, []);

  const nav = useNavigate();
  if (User?.role === "admin") {
    nav("/admin");
  }else{
    nav("/DasboardUser")
  }

  return <Outlet/>
};

export default Redirect;
