import { API_BASE_URL, IS_DEMO_MODE } from './config';
import { demoStorage } from './demoStorage';

export default async function bulkRenameFiles(offset: number, limit: number, prefix: string, sortBy: string, order: 'asc' | 'desc') {
    if (IS_DEMO_MODE) {
        return demoStorage.bulkRename(offset, limit, prefix, sortBy, order);
    }

    const response = await fetch(`${API_BASE_URL}/bulk/rename`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ offset, limit, prefix, sortBy, order }),
    });

    if (!response.ok) {
        throw new Error('Failed to rename files');
    }

    const data = await response.json();
    return data;
}
