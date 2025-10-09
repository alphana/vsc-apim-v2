
import {
    Deployment,
    UpdateDeploymentStatusPayload,
    PaginatedApiResponse,
    GetDeploymentParams
} from '@/types/deployment';
import {AxiosResponse} from "axios";
import api from "@/services/api.ts";


export const getDeployments = async (): Promise<Deployment[]> => {

    const response: AxiosResponse<Deployment[]> = await api.get('/deployments');
    return response.data;
};


export const getDeploymentById = async ({ deploymentId }: GetDeploymentParams): Promise<Deployment> => {
    const response: AxiosResponse<Deployment> = await api.get(`/deployments/${deploymentId}`);
    return response.data;
};



export const updateDeploymentStatus = async (
    deploymentId: string,
    payload: UpdateDeploymentStatusPayload
): Promise<Deployment> => {
    const response: AxiosResponse<Deployment> = await api.patch(
        `/deployments/${deploymentId}/status`,
        payload
    );
    return response.data;
};

export const createDeployment = async (payload: Omit<Deployment, 'id' | 'metrics' | 'status' | 'lastDeployed' | 'version'>): Promise<Deployment> => {
    const response: AxiosResponse<Deployment> = await api.post('/deployments', payload);
    return response.data;
};


export const deleteDeployment = async (deploymentId: string): Promise<void> => {
    await api.delete(`/deployments/${deploymentId}`);
};