import GeneralApi from "../../../services/refresh.token";
import type { UpdateRoleType } from "../schemas/updaterole";

const UpdateRole = async (data: UpdateRoleType) => {
  // const ApiRole = await fetch("https://allo-marie.onrender.com/api/v1/users/updaterole", {
  //     method: "PATCH",
  //     credentials: "include",
  //     body: JSON.stringify(data),
  //     headers:{
  //         "Content-Type": "application/json"
  //     }
  // })

  // const update = await ApiRole.json()

  // return update

  return GeneralApi("users/updaterole", {
    method: "PATCH",
    credentials: "include",
    body: JSON.stringify(data),
    headers: {
      "Content-Type": "application/json",
    },
  });
};

export default UpdateRole;
