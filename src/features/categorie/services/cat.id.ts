import GeneralApi from "../../../services/refresh.token"

const ApiCatId = (id: string) => {
    return GeneralApi(`cat/${id}`, {
        method: "GET",
        credentials: "include",
        headers: {
            "Content-Type": "application/json"
        }
    })
}


export default ApiCatId