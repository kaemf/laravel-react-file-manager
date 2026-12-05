import { API_BASE_URL, IS_DEMO_MODE } from './config';
import { demoStorage } from './demoStorage';

export default async function uploadFile(file: File, name: string) {
    if (IS_DEMO_MODE) {
        return demoStorage.uploadFile(file, name);
    }

    try {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('name', name);

        const response = await fetch(API_BASE_URL, {
            method: 'POST',
            headers: {
                'Accept': 'application/json'
            },
            body: formData
        });

        const data = await response.json();
        console.log(data);
    } catch (e) {
        console.log(e);
    }
}
