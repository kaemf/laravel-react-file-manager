import { API_BASE_URL, IS_DEMO_MODE } from './config';
import { demoStorage } from './demoStorage';

export default async function deleteFile(fileName: string) {
    try {
        if (!fileName) return false;

        if (IS_DEMO_MODE) {
            return demoStorage.deleteFile(fileName);
        }

        await fetch(`${API_BASE_URL}/delete/${encodeURIComponent(fileName)}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
            },
        });

        return true;
    } catch (e) {
        console.log(e);
        return false;
    }
}
