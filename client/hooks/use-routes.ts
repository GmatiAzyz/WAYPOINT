import { useQuery } from "@tanstack/react-query";
import { getRoutes, type ListingFilters } from "@/services/routes";

export function useRoutes(filters?: ListingFilters) {
  return useQuery({
    queryKey: ["routes", filters],
    queryFn: () => getRoutes(filters),
  });
}
