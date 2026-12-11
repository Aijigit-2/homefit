import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/store/auth';

import { api } from './client';
import type {
  CatalogItem,
  EquipmentCategory,
  Location,
  LocationInput,
  Paginated,
  Profile,
  ProfileStatistics,
  ProfileUpdate,
  UserEquipment,
  UserEquipmentInput,
} from './types';

export const keys = {
  profile: ['profile'] as const,
  statistics: ['profile', 'statistics'] as const,
  categories: ['equipment', 'categories'] as const,
  catalog: (params: object) => ['equipment', 'catalog', params] as const,
  equipment: ['equipment', 'mine'] as const,
  equipmentList: (params: object) => ['equipment', 'mine', 'list', params] as const,
  equipmentItem: (id: number) => ['equipment', 'mine', id] as const,
  locations: ['locations'] as const,
  location: (id: number) => ['locations', id] as const,
};

// --- Profile -------------------------------------------------------------------

export function useProfile() {
  const signedIn = useAuth((s) => s.status === 'signedIn');
  return useQuery({
    queryKey: keys.profile,
    queryFn: () => api<Profile>('/profile/'),
    enabled: signedIn,
  });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: ProfileUpdate) => api<Profile>('/profile/', { method: 'PATCH', body }),
    onSuccess: (profile) => qc.setQueryData(keys.profile, profile),
  });
}

export function useStatistics() {
  return useQuery({
    queryKey: keys.statistics,
    queryFn: () => api<ProfileStatistics>('/profile/statistics/'),
  });
}

// --- Equipment -----------------------------------------------------------------

export function useCategories() {
  return useQuery({
    queryKey: keys.categories,
    queryFn: () => api<EquipmentCategory[]>('/equipment/categories/'),
    staleTime: Infinity,
  });
}

export function useCatalog(params: { category?: string; search?: string } = {}) {
  return useQuery({
    queryKey: keys.catalog(params),
    queryFn: () =>
      api<Paginated<CatalogItem>>('/equipment/catalog/', {
        query: { ...params, page_size: 200 },
      }).then((r) => r.results),
    staleTime: 10 * 60_000,
  });
}

export function useMyEquipment(
  params: { category?: string; search?: string; location?: number } = {},
) {
  return useQuery({
    queryKey: keys.equipmentList(params),
    queryFn: () =>
      api<Paginated<UserEquipment>>('/equipment/', { query: params }).then((r) => r.results),
  });
}

export function useEquipmentItem(id: number) {
  return useQuery({
    queryKey: keys.equipmentItem(id),
    queryFn: () => api<UserEquipment>(`/equipment/${id}/`),
    enabled: Number.isFinite(id),
  });
}

function useInvalidateGym() {
  const qc = useQueryClient();
  return () =>
    Promise.all([
      qc.invalidateQueries({ queryKey: keys.equipment }),
      qc.invalidateQueries({ queryKey: keys.locations }),
      qc.invalidateQueries({ queryKey: keys.statistics }),
    ]);
}

export function useSaveEquipment() {
  const invalidate = useInvalidateGym();
  return useMutation({
    mutationFn: ({ id, body }: { id?: number; body: UserEquipmentInput }) =>
      id
        ? api<UserEquipment>(`/equipment/${id}/`, { method: 'PATCH', body })
        : api<UserEquipment>('/equipment/', { method: 'POST', body }),
    onSuccess: invalidate,
  });
}

export function useDeleteEquipment() {
  const invalidate = useInvalidateGym();
  return useMutation({
    mutationFn: (id: number) => api<void>(`/equipment/${id}/`, { method: 'DELETE' }),
    onSuccess: invalidate,
  });
}

// --- Locations -----------------------------------------------------------------

export function useLocations() {
  return useQuery({
    queryKey: keys.locations,
    queryFn: () => api<Paginated<Location>>('/locations/').then((r) => r.results),
  });
}

export function useLocation(id: number) {
  return useQuery({
    queryKey: keys.location(id),
    queryFn: () => api<Location>(`/locations/${id}/`),
    enabled: Number.isFinite(id),
  });
}

export function useSaveLocation() {
  const invalidate = useInvalidateGym();
  return useMutation({
    mutationFn: ({ id, body }: { id?: number; body: LocationInput }) =>
      id
        ? api<Location>(`/locations/${id}/`, { method: 'PATCH', body })
        : api<Location>('/locations/', { method: 'POST', body }),
    onSuccess: invalidate,
  });
}

export function useDeleteLocation() {
  const invalidate = useInvalidateGym();
  return useMutation({
    mutationFn: (id: number) => api<void>(`/locations/${id}/`, { method: 'DELETE' }),
    onSuccess: invalidate,
  });
}

export function useLocationEquipmentAvailability(locationId: number) {
  const invalidate = useInvalidateGym();
  return useMutation({
    mutationFn: ({ equipmentId, isAvailable }: { equipmentId: number; isAvailable: boolean }) =>
      api<Location>(`/locations/${locationId}/equipment/${equipmentId}/`, {
        method: 'PATCH',
        body: { is_available: isAvailable },
      }),
    onSuccess: invalidate,
  });
}

export function useRemoveLocationEquipment(locationId: number) {
  const invalidate = useInvalidateGym();
  return useMutation({
    mutationFn: (equipmentId: number) =>
      api<void>(`/locations/${locationId}/equipment/${equipmentId}/`, { method: 'DELETE' }),
    onSuccess: invalidate,
  });
}

export function useCopyLocationEquipment(locationId: number) {
  const invalidate = useInvalidateGym();
  return useMutation({
    mutationFn: (targetId: number) =>
      api<Location>(`/locations/${locationId}/copy-equipment/`, {
        method: 'POST',
        body: { target_location: targetId },
      }),
    onSuccess: invalidate,
  });
}

// --- Account -------------------------------------------------------------------

export function useDeleteAccount() {
  const reset = useAuth((s) => s.reset);
  return useMutation({
    mutationFn: (password: string) =>
      api<void>('/auth/delete-account/', { method: 'POST', body: { password } }),
    onSuccess: reset,
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (body: { old_password: string; new_password: string }) =>
      api<{ detail: string }>('/auth/change-password/', { method: 'POST', body }),
  });
}
