import { api } from "../api";

export const ArsenalService = {
    async sendSmish(numbers: string[], message: string, provider: string): Promise<string> {
        const res = await api.post("/action/smish", {
            numbers,
            message,
            config: { provider }
        });
        return res.data; // "Sent to X recipients"
    },

    async initiateVoice(text: string, voiceId: string): Promise<string> {
        const res = await api.post("/action/voice", {
            text,
            voice_id: voiceId
        });
        return res.data;
    }
};
