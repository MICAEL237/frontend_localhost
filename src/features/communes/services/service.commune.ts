import GeneralApi from "../../../services/refresh.token";
import { fetchAllPages, readDataArray } from "../../../services/pagination";
import type { CommuneType } from "../types";

const ListCommune = async () =>
  fetchAllPages<CommuneType>(
    (page, limit) =>
      GeneralApi(`commune?page=${page}&limit=${limit}`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      }),
    readDataArray,
    "Impossible de charger toutes les communes.",
  );

export default ListCommune