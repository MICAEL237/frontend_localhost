import GeneralApi from "../../../services/refresh.token"
import { DEFAULT_PAGE_SIZE, paginationQuery } from "../../../services/pagination";

const meApiSign = (page = 1, limit = DEFAULT_PAGE_SIZE) => {
    return GeneralApi(`sign/me${paginationQuery(page, limit)}`, {
        method: "GET",
        credentials: "include",
        headers: {
            "Content-Type": "application/json"
        }
    })
}


export default meApiSign