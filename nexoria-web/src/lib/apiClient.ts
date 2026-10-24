const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/$/, "");

export async function apiFetch(path: string, options: RequestInit = {}): Promise<Response> {
    const response = await fetch(`${API_URL}${path}`, {
        ...options,
        credentials: "include",
        headers: {
            ...(options.headers || {}),
            ...(options.method && options.method !== "GET" && options.method !== "HEAD"
                ? { "Content-Type": "application/json" }
                : {}),
        },
    });
    return response;
}
