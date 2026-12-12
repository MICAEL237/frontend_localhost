import GeneralApi from "../../../services/refresh.token";
import { DEFAULT_PAGE_SIZE, paginationQuery } from "../../../services/pagination";

const AssignedSignals = (page = 1, limit = DEFAULT_PAGE_SIZE) =>
  GeneralApi(`assigner/mes-signalements${paginationQuery(page, limit)}`, {
    method: "GET",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
  });

export default AssignedSignals;
