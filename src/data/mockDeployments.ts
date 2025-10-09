import {Deployment, DeploymentStatus} from "@/types/deployment";

// Başlangıç mock verisi
const INITIAL_MOCK_DEPLOYMENTS: Deployment[] = [
    {
        id: "1",
        name: "api-gateway-prod",
        status: "running",
        version: "v2.4.1",
        replicas: 3,
        targetReplicas: 3,
        metrics: {
            uptime: "12d 4h",
            cpu: "45%",
            memory: "2.1 GB"
        },
        lastDeployed: "2 hours ago",
        namespace: "production",
    },
    {
        id: "2",
        name: "auth-service",
        status: "running",
        version: "v1.8.2",
        replicas: 2,
        targetReplicas: 2,
        metrics: {
            uptime: "8d 12h",
            cpu: "22%",
            memory: "1.5 GB"
        },
        lastDeployed: "1 day ago",
        namespace: "production",
    },
    {
        id: "3",
        name: "payment-processor",
        status: "error",
        version: "v3.1.0",
        replicas: 1,
        targetReplicas: 3,
        metrics: {
            uptime: "2h 15m",
            cpu: "78%",
            memory: "3.8 GB"
        },
        lastDeployed: "2 hours ago",
        namespace: "production",
    },
    {
        id: "4",
        name: "notification-worker",
        status: "running",
        version: "v1.5.4",
        replicas: 4,
        targetReplicas: 4,
        metrics: {
            uptime: "15d 2h",
            cpu: "18%",
            memory: "980 MB"
        },
        lastDeployed: "5 days ago",
        namespace: "production",
    },
    {
        id: "5",
        name: "analytics-engine",
        status: "pending",
        version: "v2.0.0-beta",
        replicas: 0,
        targetReplicas: 2,
        metrics: {
            uptime: "-",
            cpu: "-",
            memory: "-"
        },
        lastDeployed: "just now",
        namespace: "staging",
    },
    {
        id: "6",
        name: "cache-service",
        status: "stopped",
        version: "v1.2.3",
        replicas: 0,
        targetReplicas: 0,
        metrics: {
            uptime: "-",
            cpu: "-",
            memory: "-"
        },
        lastDeployed: "3 days ago",
        namespace: "production",
    },
];

// Uygulama belleğinde mock veriyi tutmak için değişken
let mockDeploymentsState: Deployment[] = [...INITIAL_MOCK_DEPLOYMENTS];

/**
 * Mock veriyi döndürür. Bu, servis katmanımızın tek "kaynağı" olacaktır.
 * CRUD operasyonları bu diziyi güncelleyecektir.
 */
export const getMockDeployments = () => mockDeploymentsState;

/**
 * Mock veriyi güncelleyen fonksiyon (CRUD operasyonları tarafından kullanılır)
 */
export const setMockDeployments = (newDeployments: Deployment[]) => {
    mockDeploymentsState = newDeployments;
};
