import { API_BASE_URL, IS_DEMO_MODE } from './config';
import { demoStorage } from './demoStorage';

export default async function getFiles(offset: number, limit: number, sortBy: string, order: 'asc' | 'desc') {
  if (IS_DEMO_MODE) {
    return demoStorage.getFiles(offset, limit, sortBy, order);
  }

  const params = new URLSearchParams({
    offset: offset.toString(),
    limit: limit.toString(),
  });

  if (sortBy && order) {
    params.append('sortBy', sortBy);
    params.append('order', order);
  }

  const response = await fetch(`${API_BASE_URL}?${params.toString()}`);
  const data = await response.json();
  return data;
}
