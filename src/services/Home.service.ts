import GeneralApi from "./refresh.token";

export const SignApi = async () => {
  const response = await GeneralApi("sign", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  const val = await response.json();

  if (!val.data) {
    return 0;
  }

  return val.data;
};
