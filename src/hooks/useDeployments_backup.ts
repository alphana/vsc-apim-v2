import {
    useQuery,
    useMutation,
    useQueryClient,
    QueryKey,
    UseMutationResult
} from '@tanstack/react-query';
import { AxiosError } from 'axios';
import {
    getDeployments,
    updateDeploymentStatus,
    createDeployment,
    deleteDeployment,
} from '@/services/deploymentService';

import {
    Deployment,
    DeploymentStatus,
    UpdateDeploymentStatusPayload,
} from '@/types/deployment';


const DEPLOYMENTS_QUERY_KEY: QueryKey = ['deployments'];

// =================================================================
// 1. Veri Çekme Hook'u (useDeployments)
// =================================================================

export const useDeployments = () => {
    return useQuery<Deployment[], AxiosError>({
        queryKey: DEPLOYMENTS_QUERY_KEY,
        queryFn: getDeployments,
        staleTime: 1000 * 60 * 5,
    });
};


// =================================================================
// 2. Veri Güncelleme Hook'u (useUpdateDeploymentStatus)
// =================================================================

export const useUpdateDeploymentStatus = (): UseMutationResult<
    Deployment,
    AxiosError,
    { id: string; newStatus: UpdateDeploymentStatusPayload['newStatus'] },
    { previousDeployments: Deployment[] | undefined }
> => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, newStatus }) => updateDeploymentStatus(id, { newStatus }),

        onMutate: async ({ id, newStatus }) => {
            await queryClient.cancelQueries({ queryKey: DEPLOYMENTS_QUERY_KEY });
            const previousDeployments = queryClient.getQueryData<Deployment[]>(DEPLOYMENTS_QUERY_KEY);

            queryClient.setQueryData<Deployment[]>(
                DEPLOYMENTS_QUERY_KEY,
                (oldData) => {
                    if (!oldData) return [];
                    return oldData.map((d) =>
                        d.id === id
                            ? {
                                ...d,
                                status: newStatus as DeploymentStatus,
                            }
                            : d
                    );
                }
            );
            return { previousDeployments };
        },

        // DÜZELTME: Kullanılmayan 'variables' parametresi '_variables' olarak değiştirildi
        onError: (err, _variables, context) => {
            console.error("Durum güncelleme hatası:", err);
            if (context?.previousDeployments) {
                queryClient.setQueryData(DEPLOYMENTS_QUERY_KEY, context.previousDeployments);
            }
        },

        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: DEPLOYMENTS_QUERY_KEY });
        },
    });
};

// =================================================================
// 3. Kaynak Oluşturma Hook'u (useCreateDeployment)
// =================================================================

export const useCreateDeployment = () => {
    const queryClient = useQueryClient();

    // Bu, API'ye gönderilen verinin tipini tanımlar
    type CreatePayload = Omit<Deployment, 'id' | 'metrics' | 'status' | 'lastDeployed' | 'version'>;

    return useMutation<Deployment, AxiosError, CreatePayload>({
        // DÜZELTME: Servis fonksiyonu doğru şekilde çağrıldı (createDeployment)
        mutationFn: (payload) => createDeployment(payload),

        onSuccess: (newDeployment) => {
            queryClient.setQueryData<Deployment[]>(
                DEPLOYMENTS_QUERY_KEY,
                (oldData) => {
                    if (!oldData) return [newDeployment];
                    return [newDeployment, ...oldData];
                }
            );
            queryClient.invalidateQueries({ queryKey: DEPLOYMENTS_QUERY_KEY, exact: true });
        },

        onError: (err) => {
            console.error("Deployment oluşturma hatası:", err);
        },

        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: DEPLOYMENTS_QUERY_KEY });
        }
    });
};

// =================================================================
// 4. Kaynak Silme Hook'u (useDeleteDeployment)
// =================================================================

export const useDeleteDeployment = () => {
    const queryClient = useQueryClient();

    return useMutation({
        // DÜZELTME: Servis fonksiyonu doğru şekilde çağrıldı (deleteDeployment)
        mutationFn: (deploymentId: string) => deleteDeployment(deploymentId),

        onMutate: async (idToDelete: string) => {
            await queryClient.cancelQueries({ queryKey: DEPLOYMENTS_QUERY_KEY });

            const previousDeployments = queryClient.getQueryData<Deployment[]>(DEPLOYMENTS_QUERY_KEY);

            queryClient.setQueryData<Deployment[]>(
                DEPLOYMENTS_QUERY_KEY,
                (oldData) => {
                    if (!oldData) return [];
                    return oldData.filter((d) => d.id !== idToDelete);
                }
            );

            return { previousDeployments };
        },

        onError: (err, _variables, context) => { // DÜZELTME: Kullanılmayan 'variables' değiştirildi
            console.error(`Deployment silme hatası:`, err);
            if (context?.previousDeployments) {
                queryClient.setQueryData(DEPLOYMENTS_QUERY_KEY, context.previousDeployments);
            }
        },

        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: DEPLOYMENTS_QUERY_KEY });
        },
    });
};