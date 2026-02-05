
export interface Domain {
    id: number;
    domain: string;
}

export interface GmailAccount {
    id: number;
    email: string;
}

export interface DomainsResponse {
    domains: Domain[];
    gmail_accounts?: GmailAccount[]; // API docs mention this
}

export interface CreateSessionRequest {
    prefix?: string;
    domain_id?: number | string;
    use_gmail?: number; // 1
    gmail_auto?: number; // 1
}

export interface SessionResponse {
    email: string;
    token: string;
    expires_at: string;
}

export interface Message {
    id: number;
    sender_name: string;
    sender_email: string;
    subject: string;
    received_at: string;
}

export interface CheckMailResponse {
    messages: Message[];
}

export interface ReadMailResponse {
    id: number;
    sender_name: string;
    sender_email: string;
    subject: string;
    content: string; // The HTML/Text content
}

export interface DeleteMailRequest {
    token: string;
    id: number;
}

const BASE_URL = 'https://mailtemp.us/api';

export const MailTempService = {
    async getDomains(): Promise<DomainsResponse> {
        try {
            const response = await fetch(`${BASE_URL}/domains`);
            if (!response.ok) {
                throw new Error('Failed to fetch domains');
            }
            return response.json();
        } catch (error) {
            throw error;
        }
    },

    async createSession(params: CreateSessionRequest): Promise<SessionResponse> {
        try {
            const response = await fetch(`${BASE_URL}/create-session`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(params),
            });

            if (!response.ok) {
                let errorMsg = 'Failed to create session';
                try {
                    const errData = await response.json();
                    if (errData && (errData as any).message) errorMsg = (errData as any).message;
                } catch (_e) { }
                throw new Error(errorMsg);
            }

            return response.json();
        } catch (error) {
            throw error;
        }
    },

    async checkMail(token: string): Promise<CheckMailResponse> {
        try {
            const response = await fetch(`${BASE_URL}/check-mail?token=${token}`);
            if (!response.ok) {
                throw new Error('Failed to check mail');
            }
            return response.json();
        } catch (error) {
            throw error;
        }
    },

    async readMail(token: string, id: number): Promise<ReadMailResponse> {
        try {
            const response = await fetch(`${BASE_URL}/read-mail?token=${token}&id=${id}`);
            if (!response.ok) {
                throw new Error('Failed to read mail');
            }
            const data = await response.json();

            // Normalize response
            const msgObj = data.message || data;
            const content = msgObj.body_html || msgObj.body_text || msgObj.content || msgObj.body || '';

            return {
                ...msgObj,
                content
            };
        } catch (error) {
            throw error;
        }
    },

    async deleteMail(token: string, id: number): Promise<void> {
        try {
            const response = await fetch(`${BASE_URL}/delete-mail`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ token, id }),
            });
            if (!response.ok) {
                throw new Error('Failed to delete mail');
            }
        } catch (error) {
            throw error;
        }
    },
};
