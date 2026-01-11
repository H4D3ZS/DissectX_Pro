import { api } from "../api";

export interface Phishlet {
    name: string;
    landing_url?: string;
    status?: string;
    login?: {
        domain: string;
        path: string;
    };
}

export const PhishletService = {
    async getAll(): Promise<Phishlet[]> {
        const res = await api.get<Phishlet[]>("/phishlets");
        return res.data;
    },

    async deploy(name: string): Promise<Phishlet> {
        const res = await api.post<Phishlet>("/phishlets/deploy", { name });
        return res.data;
    },

    async deployInstant(targetUrl: string): Promise<Phishlet> {
        const res = await api.post<Phishlet>("/phishlets/instant", { target_url: targetUrl });
        return res.data;
    }
};
