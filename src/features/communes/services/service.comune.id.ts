import GeneralApi from "../../../services/refresh.token"

const ApiComId = (id: string) => {
    return GeneralApi(`commune/${id}`, {
        method: "GET",
        credentials: "include",
        headers: {
            "Content-Type": "application/json"
        }
    })
}


export default ApiComId