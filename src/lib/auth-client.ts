export function getDashboardPathForRole(role: string): string {
  switch (role) {
    case "ADMIN":
      return "/dashboard/admin";
    case "PETANI":
      return "/dashboard/petani";
    case "PEMBELI_BISNIS":
      return "/dashboard/bisnis";
    case "KURIR":
      return "/dashboard/kurir";
    case "KONSUMEN":
    default:
      return "/dashboard/konsumen";
  }
}
