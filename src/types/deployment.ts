export type DeploymentStatus = "running" | "stopped" | "error" | "pending";


export interface DeploymentMetrics {
    uptime: string;    // Örn: "12d 4h"
    cpu: string;       // Örn: "45%"
    memory: string;    // Örn: "2.1 GB"
}

export interface Deployment {
    id: string;            // Benzersiz kimlik
    name: string;          // Deployment adı (zorunlu)
    namespace: string;     // Ait olduğu namespace (zorunlu)
    version: string;       // Çalışan versiyon (zorunlu)
    lastDeployed: string;  // Son dağıtım zamanı (zorunlu)

    // Durum
    status: DeploymentStatus; // Kısıtlı tipten gelir

    // Replikalar
    replicas: number;        // Şu anki çalışan kopya sayısı (zorunlu)
    targetReplicas: number;  // Hedeflenen/istenilen kopya sayısı (zorunlu)

    // Metrikler
    metrics: DeploymentMetrics; // Gruplanmış metrikler
}


export interface UpdateDeploymentStatusPayload {
    // Exclude ile kısıtlama yaparak sadece 'running' veya 'stopped' gönderilebileceğini garanti ederiz.
    id: string;
    newStatus: Exclude<DeploymentStatus, "error" | "pending">;
}



export interface GetDeploymentParams {
    deploymentId: string;
}



export interface PaginatedApiResponse<T> {
    data: T[]; // Gerçek veri listesi
    meta: {
        totalItems: number;
        totalPages: number;
        currentPage: number;
        itemsPerPage: number;
    };
}