export async function api(path, method = 'GET', body) {
    const response = await fetch('/api/' + path, {
        method,
        credentials: 'same-origin',
        headers: {
            'Content-Type': 'application/json',
            'X-Textile-Request': '1'
        },
        ...(body !== undefined ? { body: JSON.stringify(body) } : {})
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        const error = new Error(data.message || 'Unable to connect to the server.');
        error.status = response.status;
        throw error;
    }

    return data;
}
