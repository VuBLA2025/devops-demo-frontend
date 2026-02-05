'use client';

import { useState, useEffect, useCallback } from 'react';
import { MailTempService, Domain, GmailAccount, SessionResponse, Message, ReadMailResponse } from '../services/mailtemp';
import { Loader2, RefreshCw, Trash2, Mail, ArrowLeft, Copy, Check } from 'lucide-react';

export default function MailTempPage() {
    const [loading, setLoading] = useState(false);
    const [initLoading, setInitLoading] = useState(true);
    const [domains, setDomains] = useState<Domain[]>([]);
    const [gmails, setGmails] = useState<GmailAccount[]>([]);
    const [session, setSession] = useState<SessionResponse | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [selectedMessage, setSelectedMessage] = useState<ReadMailResponse | null>(null);
    const [checkingInfo, setCheckingInfo] = useState(false);

    // Creation form state
    const [prefix, setPrefix] = useState('');
    const [selectedDomainId, setSelectedDomainId] = useState<string>('');
    const [useGmail, setUseGmail] = useState(false);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        fetchDomains();
    }, []);

    const fetchDomains = async () => {
        try {
            const data = await MailTempService.getDomains();
            setDomains(data.domains || []);
            setGmails(data.gmail_accounts || []);
            if (data.domains && data.domains.length > 0) {
                setSelectedDomainId(data.domains[0].id.toString());
            }
        } catch (err) {
            console.error('Failed to load domains', err);
        } finally {
            setInitLoading(false);
        }
    };

    const handleCreateSession = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setSession(null);
        setMessages([]);
        setSelectedMessage(null);

        try {
            const params: any = {};
            if (prefix) params.prefix = prefix;

            if (useGmail) {
                params.use_gmail = 1;
                params.gmail_auto = 1;
            } else {
                if (selectedDomainId) params.domain_id = parseInt(selectedDomainId);
            }

            const newSession = await MailTempService.createSession(params);
            setSession(newSession);
            // Automatically start checking mail
            checkMail(newSession.token);
        } catch (err) {
            console.error(err);
            alert('Failed to create email session');
        } finally {
            setLoading(false);
        }
    };

    const checkMail = useCallback(async (token: string) => {
        setCheckingInfo(true);
        try {
            const data = await MailTempService.checkMail(token);
            setMessages(data.messages || []);
        } catch (err) {
            console.error('Check mail error', err);
        } finally {
            setCheckingInfo(false);
        }
    }, []);

    // Auto-check mail every 10 seconds if session is active
    useEffect(() => {
        if (!session?.token) return;

        const interval = setInterval(() => {
            checkMail(session.token);
        }, 10000);

        return () => clearInterval(interval);
    }, [session, checkMail]);

    const handleReadMail = async (id: number) => {
        if (!session?.token) return;
        setLoading(true);
        try {
            const data = await MailTempService.readMail(session.token, id);
            setSelectedMessage(data);
        } catch (err) {
            console.error(err);
            alert('Failed to read email');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteMail = async (id: number) => {
        if (!session?.token) return;
        if (!confirm('Are you sure you want to delete this email?')) return;

        // Optimistic update
        setMessages(prev => prev.filter(m => m.id !== id));
        if (selectedMessage?.id === id) setSelectedMessage(null);

        try {
            await MailTempService.deleteMail(session.token, id);
        } catch (err) {
            console.error(err);
            alert('Failed to delete email');
            // Revert if needed, but for temp mail simple is often fine
            checkMail(session.token);
        }
    };

    const copyToClipboard = (text: string) => {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(() => {
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
            }).catch(err => {
                console.error('Failed to copy: ', err);
            });
        } else {
            // Fallback
            const textArea = document.createElement("textarea");
            textArea.value = text;
            textArea.style.position = "fixed";  // Avoid scrolling to bottom
            document.body.appendChild(textArea);
            textArea.focus();
            textArea.select();
            try {
                document.execCommand('copy');
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
            } catch (err) {
                console.error('Fallback: Oops, unable to copy', err);
            }
            document.body.removeChild(textArea);
        }
    };

    if (initLoading) {
        return (
            <div className="flex h-screen items-center justify-center bg-gray-50">
                <Loader2 className="h-8 w-8 animate-spin text-pink-600" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-8">
            <div className="mx-auto max-w-5xl rounded-2xl bg-white shadow-xl overflow-hidden min-h-[600px] flex flex-col md:flex-row">

                {/* Sidebar / Configuration */}
                <div className="w-full md:w-80 border-r border-gray-100 bg-gray-50 p-6 flex flex-col">
                    <h1 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
                        <Mail className="mr-2 h-6 w-6 text-pink-600" />
                        MailTemp
                    </h1>

                    {!session ? (
                        <form onSubmit={handleCreateSession} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Prefix (Optional)</label>
                                <input
                                    type="text"
                                    value={prefix}
                                    onChange={e => setPrefix(e.target.value)}
                                    placeholder="e.g. myname"
                                    className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-pink-500 focus:outline-none"
                                />
                            </div>

                            <div className="flex items-center space-x-2">
                                <input
                                    type="checkbox"
                                    id="useGmail"
                                    checked={useGmail}
                                    onChange={e => setUseGmail(e.target.checked)}
                                    className="rounded text-pink-600 focus:ring-pink-500"
                                />
                                <label htmlFor="useGmail" className="text-sm text-gray-700">Use Gmail (Random)</label>
                            </div>

                            {!useGmail && domains.length > 0 && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Domain</label>
                                    <select
                                        value={selectedDomainId}
                                        onChange={e => setSelectedDomainId(e.target.value)}
                                        className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-pink-500 focus:outline-none"
                                    >
                                        {domains.map(d => (
                                            <option key={d.id} value={d.id}>{d.domain}</option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full rounded-lg bg-pink-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-pink-700 disabled:opacity-70 flex items-center justify-center"
                            >
                                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Create Email'}
                            </button>
                        </form>
                    ) : (
                        <div className="space-y-6">
                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Active Email</label>
                                <div className="mt-1 p-3 bg-white rounded-lg border border-pink-100 shadow-sm">
                                    <div className="text-sm font-medium text-gray-900 break-all">{session.email}</div>
                                    <button
                                        onClick={() => copyToClipboard(session.email)}
                                        className="mt-2 text-xs text-pink-600 font-medium flex items-center hover:text-pink-700"
                                    >
                                        {copied ? <Check className="h-3 w-3 mr-1" /> : <Copy className="h-3 w-3 mr-1" />}
                                        {copied ? 'Copied' : 'Copy Address'}
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Expires At</label>
                                <div className="mt-1 text-sm text-gray-700">
                                    {new Date(session.expires_at).toLocaleTimeString()}
                                </div>
                            </div>

                            <button
                                onClick={() => setSession(null)}
                                className="w-full rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition"
                            >
                                Create New
                            </button>
                        </div>
                    )}

                    <div className="mt-auto pt-6 text-xs text-gray-400">
                        <p>Refreshes every 10s</p>
                    </div>
                </div>

                {/* Main Content Area */}
                <div className="flex-1 flex flex-col bg-white">
                    {session ? (
                        selectedMessage ? (
                            // Message View
                            <div className="h-full flex flex-col">
                                <div className="border-b border-gray-100 p-4 flex items-center justify-between bg-gray-50/50">
                                    <button
                                        onClick={() => setSelectedMessage(null)}
                                        className="text-gray-500 hover:text-gray-900 flex items-center text-sm font-medium"
                                    >
                                        <ArrowLeft className="h-4 w-4 mr-1" /> Back to Inbox
                                    </button>
                                    <button
                                        onClick={() => handleDeleteMail(selectedMessage.id)}
                                        className="text-red-500 hover:text-red-700 p-2 rounded-full hover:bg-red-50"
                                        title="Delete"
                                    >
                                        <Trash2 className="h-5 w-5" />
                                    </button>
                                </div>
                                <div className="p-6 overflow-auto flex-1">
                                    <h2 className="text-2xl font-bold text-gray-900 mb-4">{selectedMessage.subject}</h2>
                                    <div className="flex items-center text-sm text-gray-500 mb-6">
                                        <span className="font-medium text-gray-900 mr-2">{selectedMessage.sender_name}</span>
                                        &lt;{selectedMessage.sender_email}&gt;
                                    </div>
                                    <div className="flex-1 bg-white border border-gray-200 rounded-lg overflow-hidden h-[500px]">
                                        <iframe
                                            srcDoc={selectedMessage.content}
                                            className="w-full h-full border-0"
                                            title="Email Content"
                                            sandbox="allow-same-origin allow-popups"
                                        />
                                    </div>
                                </div>
                            </div>
                        ) : (
                            // Inbox View
                            <div className="h-full flex flex-col">
                                <div className="border-b border-gray-100 p-4 flex items-center justify-between">
                                    <h2 className="text-lg font-bold text-gray-900">Inbox</h2>
                                    <button
                                        onClick={() => session && checkMail(session.token)}
                                        disabled={checkingInfo}
                                        className={`p-2 rounded-full text-gray-500 hover:bg-gray-100 transition ${checkingInfo ? 'animate-spin' : ''}`}
                                        title="Refresh"
                                    >
                                        <RefreshCw className="h-5 w-5" />
                                    </button>
                                </div>

                                <div className="flex-1 overflow-auto p-0">
                                    {messages.length === 0 ? (
                                        <div className="h-full flex flex-col items-center justify-center text-gray-400 p-8">
                                            <div className="bg-gray-50 p-4 rounded-full mb-4">
                                                <Mail className="h-8 w-8" />
                                            </div>
                                            <p>Your inbox is empty</p>
                                            <p className="text-sm mt-1">Waiting for incoming emails...</p>
                                        </div>
                                    ) : (
                                        <div className="divide-y divide-gray-100">
                                            {messages.map((msg) => (
                                                <div
                                                    key={msg.id}
                                                    onClick={() => handleReadMail(msg.id)}
                                                    className="p-4 hover:bg-gray-50 cursor-pointer transition flex items-start group"
                                                >
                                                    <div className="h-10 w-10 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center text-lg font-bold mr-4 shrink-0">
                                                        {msg.sender_name.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex justify-between items-baseline mb-1">
                                                            <h3 className="text-sm font-bold text-gray-900 truncate pr-4">{msg.sender_name}</h3>
                                                            <span className="text-xs text-gray-400 shrink-0">{new Date(msg.received_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                        </div>
                                                        <p className="text-sm font-medium text-gray-800 truncate">{msg.subject}</p>
                                                        <p className="text-xs text-gray-500 truncate mt-0.5">{msg.sender_email}</p>
                                                    </div>
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleDeleteMail(msg.id);
                                                        }}
                                                        className="ml-2 p-2 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        )
                    ) : (
                        // Empty State (No Session)
                        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                            <div className="w-24 h-24 bg-gradient-to-tr from-pink-100 to-purple-100 rounded-full flex items-center justify-center mb-6">
                                <Mail className="h-10 w-10 text-pink-500" />
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome to MailTemp</h2>
                            <p className="text-gray-500 max-w-md">
                                Create a temporary disposable email address instantly. Protect your personal email from spam, bots, and phishing.
                            </p>
                            <div className="mt-8 grid grid-cols-3 gap-6 text-center max-w-lg w-full">
                                <div>
                                    <div className="font-bold text-gray-900 text-xl">Privacy</div>
                                    <div className="text-xs text-gray-500 mt-1">No personal info needed</div>
                                </div>
                                <div>
                                    <div className="font-bold text-gray-900 text-xl">Speed</div>
                                    <div className="text-xs text-gray-500 mt-1">Instant generation</div>
                                </div>
                                <div>
                                    <div className="font-bold text-gray-900 text-xl">Secure</div>
                                    <div className="text-xs text-gray-500 mt-1">HTTPS Encrypted</div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
