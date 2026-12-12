import GeneralApi from "../../../services/refresh.token";
import { fetchAllPages, readDataArray } from "../../../services/pagination";
import type { CategrieType } from "../types/read.type";

const ListCategorie = async () =>
  fetchAllPages<CategrieType>(
    (page, limit) =>
      GeneralApi(`cat?page=${page}&limit=${limit}`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      }),
    readDataArray,
    "Impossible de charger toutes les catégories.",
  );

export default ListCategorie