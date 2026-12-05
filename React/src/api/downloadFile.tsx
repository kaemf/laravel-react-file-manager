import axios from 'axios';
import { API_BASE_URL, IS_DEMO_MODE } from './config';
import { demoStorage } from './demoStorage';

const handleDownload = async (fileName: string) => {
    if (IS_DEMO_MODE) {
        return demoStorage.downloadFile(fileName);
    }

    try {
        const response = await axios.get(`${API_BASE_URL}/download/${encodeURIComponent(fileName)}`, {
            responseType: 'blob',
        });

        const url = window.URL.createObjectURL(new Blob([response.data]));

        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', fileName);
        document.body.appendChild(link);
        link.click();

        link.parentNode?.removeChild(link);
        window.URL.revokeObjectURL(url);
    } catch (error) {
        console.error('Ошибка при скачивании файла', error);
    }
};

export default handleDownload;
