import GeneralApi from "../../../services/refresh.token"

const ApiSignId = (id: string) => {
    return GeneralApi(`sign/${id}`, {
        method: "GET",
        credentials: "include",
        headers: {
            "Content-Type": "application/json"
        }
    })
}


export default ApiSignId