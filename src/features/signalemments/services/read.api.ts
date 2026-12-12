import GeneralApi from "../../../services/refresh.token"
import { DEFAULT_PAGE_SIZE, paginationQuery } from "../../../services/pagination";

const SignReadApi = async (
    page = 1,
    limit = DEFAULT_PAGE_SIZE,
) => {

    // const Api = await fetch("https://allo-marie.onrender.com/api/v1/admin", { 
    //     method: "GET",
    //     credentials: "include",
    //     headers: {
    //         "Content-Type": "application/json"
    //     }
    // })

    // console.log("appeler")

    // const userApi = await Api.json()
    // console.log(userApi)

    // return userApi

   return GeneralApi(`sign${paginationQuery(page, limit)}`,{
        method: "GET",
        credentials: "include",
        headers: {
            "Content-Type": "application/json"
        } })

}

export const SignReadByCommune = (
    communeId: string,
    page = 1,
    limit = DEFAULT_PAGE_SIZE,
) =>
    GeneralApi(
        `sign/commune/${encodeURIComponent(communeId)}${paginationQuery(page, limit)}`,
        {
            method: "GET",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
            },
        },
    );

export default SignReadApi