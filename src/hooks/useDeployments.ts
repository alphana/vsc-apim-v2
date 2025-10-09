import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
    Deployment,
    UpdateDeploymentStatusPayload,
    // CreateDeploymentPayload tipi, eğer useDeployment.ts'de tanımlı değilse burada varsayalım
    // VEYA service'daki Omit tipini doğrudan kullanalım
} from "@/types/deployment";
import {
    getDeployments,
    updateDeploymentStatus,
    deleteDeployment,
    // createDeployment
} from "@/services/deploymentService"; // Servis fonksiyonlarını varsayıyoruz

// TanStack Query için anahtar
const DEPLOYMENTS_QUERY_KEY = ["deployments"];

// =================================================================
// 1. Tüm Deployment'ları Çekme (READ)
// =================================================================
export const useDeployments = () => {
    return useQuery<Deployment[], Error>({
        queryKey: DEPLOYMENTS_QUERY_KEY,
        queryFn: getDeployments,
        // API'dan veri çekme sıklığını belirtebiliriz (örn: her 60 saniyede bir)
        staleTime: 60000,
    });
};

// =================================================================
// 2. Deployment Durumunu Güncelleme (UPDATE - Status)
// =================================================================
export const useUpdateDeploymentStatus = () => {
    const queryClient = useQueryClient();

    return useMutation<Deployment, Error, UpdateDeploymentStatusPayload, { previousDeployments: Deployment[] | undefined }>({
        mutationFn: ({ id, newStatus }) => updateDeploymentStatus(id, { status: newStatus }),

        // İyimser Güncelleme (Optimistic Update) Başlangıcı
        onMutate: async (newDeploymentStatus) => {
            await queryClient.cancelQueries({ queryKey: DEPLOYMENTS_QUERY_KEY });

            const previousDeployments = queryClient.getQueryData<Deployment[]>(DEPLOYMENTS_QUERY_KEY);

            queryClient.setQueryData<Deployment[]>(DEPLOYMENTS_QUERY_KEY, (old) => {
                if (!old) return [];
                return old.map(deployment =>
                    deployment.id === newDeploymentStatus.id
                        ? { ...deployment, status: newDeploymentStatus.newStatus, lastDeployed: 'just now' } // Hemen durumu yansıtır
                        : deployment
                );
            });

            return { previousDeployments };
        },

        // Hata durumunda eski durumu geri yükle
        onError: (err, newDeploymentStatus, context) => {
            console.error(newDeploymentStatus);
            console.error(err);

            if (context?.previousDeployments) {
                queryClient.setQueryData(DEPLOYMENTS_QUERY_KEY, context.previousDeployments);
            }
        },

        // Başarı veya hata ne olursa olsun, arka planda güncel listeyi tekrar çek
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: DEPLOYMENTS_QUERY_KEY });
        },
    });
};

// =================================================================
// 3. Deployment Silme (DELETE)
// =================================================================
export const useDeleteDeployment = () => {
    const queryClient = useQueryClient();

    return useMutation<void, Error, string, { previousDeployments: Deployment[] | undefined }>({
        mutationFn: deleteDeployment,

        // İyimser Güncelleme (Optimistic Update) Başlangıcı
        onMutate: async (deploymentId) => {
            await queryClient.cancelQueries({ queryKey: DEPLOYMENTS_QUERY_KEY });

            const previousDeployments = queryClient.getQueryData<Deployment[]>(DEPLOYMENTS_QUERY_KEY);

            // Silinen öğeyi listeden çıkar
            queryClient.setQueryData<Deployment[]>(DEPLOYMENTS_QUERY_KEY, (old) => {
                if (!old) return [];
                return old.filter(deployment => deployment.id !== deploymentId);
            });

            return { previousDeployments };
        },

        // Hata durumunda eski durumu geri yükle
        onError: (err, deploymentId, context) => {
            console.error(err,deploymentId);
            if (context?.previousDeployments) {
                queryClient.setQueryData(DEPLOYMENTS_QUERY_KEY, context.previousDeployments);
            }
        },

        // Başarı veya hata ne olursa olsun, arka planda güncel listeyi tekrar çek
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: DEPLOYMENTS_QUERY_KEY });
        },
    });
};

// =================================================================
// * 4. Yeni Deployment Oluşturma (CREATE) - Varsayılan olarak eklenmedi ancak ihtiyaç olursa
// =================================================================
// export const useCreateDeployment = () => {
//     const queryClient = useQueryClient();
//     // CreatePayload tipini, deploymentService.ts'deki createDeployment fonksiyonundan almalısınız.
//     // export const createDeployment = async (payload: Omit<Deployment, 'id' | 'metrics' | 'status' | 'lastDeployed' | 'version'>): Promise<Deployment> => {...
//     type CreatePayload = Omit<Deployment, 'id' | 'metrics' | 'status' | 'lastDeployed' | 'version'>;

//     return useMutation<Deployment, Error, CreatePayload>({
//         mutationFn: createDeployment,
//         onSuccess: () => {
//             // Oluşturma başarılı olduğunda listeyi yeniden çek
//             queryClient.invalidateQueries({ queryKey: DEPLOYMENTS_QUERY_KEY });
//         },
//     });
// };
