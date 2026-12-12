import GeneralApi from "../../../services/refresh.token";

const UpdateSignalementStatus = (
  id: string,
  status: string,
  motif?: string,
) =>
  GeneralApi(`sign/${id}`, {
    method: "PATCH",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      status,
      ...(motif ? { motif } : {}),
    }),
  });

export default UpdateSignalementStatus;
