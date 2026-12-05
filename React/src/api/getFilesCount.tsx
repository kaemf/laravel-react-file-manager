import { API_BASE_URL, IS_DEMO_MODE } from './config';
import { demoStorage } from './demoStorage';

export default async function getFilesCount() {
    if (IS_DEMO_MODE) {
        return demoStorage.getFilesCount();
    }

    try {
        const response = await fetch(`${API_BASE_URL}/count`, {
            method: 'GET',
            headers: {
                'Accept': 'application/json'
            }
        });
        const data = await response.json();

        return data.total;
    } catch (e) {
        console.log(e);
    }
}
