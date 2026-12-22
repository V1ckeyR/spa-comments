import axios from "axios";

export const extractErrorMessage = (data: unknown): string => {
    if (typeof data === 'string') {
        return data.startsWith('<') ? 'Server error occurred' : data;
    }
    if (Array.isArray(data) && data.length > 0) {
        return String(data[0]);
    }
    if (data && typeof data === 'object') {
        const firstValue = Object.values(data)[0];
        return extractErrorMessage(firstValue);
    }
    return 'Something went wrong. Please try again later.';
};

export const getApiErrorMessage = (
    err: unknown,
    fallback: string = 'Cannot connect to the server. Please try again later.'
): string => {
    if (axios.isAxiosError(err) && err.response?.data) {
        if (err.response.status >= 500) {
            return 'Server error occurred. Please try again later.';
        }
        return extractErrorMessage(err.response.data);
    }
    return fallback;
}
