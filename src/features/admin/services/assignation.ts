import GeneralApi from "../../../services/refresh.token";
import type { assignerIType } from "../schemas/assigner";

const Assigner = async (data: assignerIType) => {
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

  return GeneralApi("assigner", {
    method: "POST",
    credentials: "include",
    body: JSON.stringify(data),
    headers: {
      "Content-Type": "application/json",
    },
  });
};

export default Assigner;
