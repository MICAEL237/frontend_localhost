export const roleHomePath = (role?: string) => {
  if (role === "admin") return "/admin";
  if (role === "agent_municipale") return "/agent";
  return "/DasboardUser";
};
