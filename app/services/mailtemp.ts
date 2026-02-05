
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
        console.log('[MailTemp] Calling GET /domains');
        try {
            const response = await fetch(`${BASE_URL}/domains`);
            console.log(`[MailTemp] GET /domains Status: ${response.status}`);
            if (!response.ok) {
                throw new Error('Failed to fetch domains');
            }
            const data = await response.json();
            console.log('[MailTemp] GET /domains Response:', data);
            return data;
        } catch (error) {
            console.error('[MailTemp] GET /domains Error:', error);
            throw error;
        }
    },

    async createSession(params: CreateSessionRequest): Promise<SessionResponse> {
        console.log('[MailTemp] Calling POST /create-session', params);
        try {
            const response = await fetch(`${BASE_URL}/create-session`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(params),
            });
            console.log(`[MailTemp] POST /create-session Status: ${response.status}`);

            if (!response.ok) {
                let errorMsg = 'Failed to create session';
                try {
                    const errData = await response.json();
                    console.log('[MailTemp] POST /create-session Error Response:', errData);
                    if (errData && (errData as any).message) errorMsg = (errData as any).message;
                } catch (_e) { }
                throw new Error(errorMsg);
            }

            const data = await response.json();
            console.log('[MailTemp] POST /create-session Response:', data);
            return data;
        } catch (error) {
            console.error('[MailTemp] POST /create-session Error:', error);
            throw error;
        }
    },

    async checkMail(token: string): Promise<CheckMailResponse> {
        console.log('[MailTemp] Calling GET /check-mail', { token });
        try {
            const response = await fetch(`${BASE_URL}/check-mail?token=${token}`);
            console.log(`[MailTemp] GET /check-mail Status: ${response.status}`);
            if (!response.ok) {
                throw new Error('Failed to check mail');
            }
            const data = await response.json();
            console.log('[MailTemp] GET /check-mail Response:', data);
            return data;
        } catch (error) {
            console.error('[MailTemp] GET /check-mail Error:', error);
            throw error;
        }
    },

    async readMail(token: string, id: number): Promise<ReadMailResponse> {
        console.log('[MailTemp] Calling GET /read-mail', { token, id });
        try {
            const response = await fetch(`${BASE_URL}/read-mail?token=${token}&id=${id}`);
            console.log(`[MailTemp] GET /read-mail Status: ${response.status}`);
            if (!response.ok) {
                throw new Error('Failed to read mail');
            }
            const data = await response.json();
            console.log('[MailTemp] GET /read-mail Response:', data);

            // Normalize response
            // Log structure shows: { status: 'success', message: { body_html: "...", ... } }
            const msgObj = data.message || data;
            const content = msgObj.body_html || msgObj.body_text || msgObj.content || msgObj.body || '';

            return {
                ...msgObj,
                content
            };
        } catch (error) {
            console.error('[MailTemp] GET /read-mail Error:', error);
            throw error;
        }
    },

    async deleteMail(token: string, id: number): Promise<void> {
        console.log('[MailTemp] Calling POST /delete-mail', { token, id });
        try {
            const response = await fetch(`${BASE_URL}/delete-mail`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ token, id }),
            });
            console.log(`[MailTemp] POST /delete-mail Status: ${response.status}`);
            if (!response.ok) {
                throw new Error('Failed to delete mail');
            }
        } catch (error) {
            console.error('[MailTemp] POST /delete-mail Error:', error);
            throw error;
        }
    },
};
