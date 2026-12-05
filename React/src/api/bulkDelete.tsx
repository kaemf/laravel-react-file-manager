import { API_BASE_URL, IS_DEMO_MODE } from './config';
import { demoStorage } from './demoStorage';

export default async function bulkDeleteFiles(
    offset: number,
    limit: number,
    sortBy: string,
    order: 'asc' | 'desc'
) {
    if (IS_DEMO_MODE) {
        return demoStorage.bulkDelete(offset, limit, sortBy, order);
    }

    const payload: any = { offset, limit };
    if (sortBy) payload.sortBy = sortBy;
    if (order) payload.order = order;

    const response = await fetch(`${API_BASE_URL}/bulk/delete`, {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
    });

    if (!response.ok) {
        throw new Error('Failed to delete files');
    }

    const data = await response.json();
    return data;
}
