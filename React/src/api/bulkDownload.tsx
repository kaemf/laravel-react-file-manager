import { API_BASE_URL, IS_DEMO_MODE } from './config';
import { demoStorage } from './demoStorage';

export async function bulkDownload(offset: number, limit: number) {
    if (IS_DEMO_MODE) {
        return demoStorage.bulkDownload(offset, limit);
    }

    try {
        const response = await fetch(`${API_BASE_URL}/bulk/download?offset=${offset}&limit=${limit}`);

        if (!response.ok) {
            throw new Error('Failed to download the zip file');
        }

        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'files.zip';
        a.click();
        window.URL.revokeObjectURL(url);
    } catch (e) {
        console.log(e);
    }
}
