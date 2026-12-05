import { getFileExtension } from "../helpers/fileExtension";
import { API_BASE_URL, IS_DEMO_MODE } from './config';
import { demoStorage } from './demoStorage';

export default async function renameFile(fileName: string, newName: string) {
    try {
        if (!fileName || !newName) return false;

        const ext = getFileExtension(fileName);
        const fullNewName = ext && newName.toLowerCase().endsWith(ext.toLowerCase())
            ? newName
            : `${newName}${ext}`;

        if (IS_DEMO_MODE) {
            return demoStorage.renameFile(fileName, fullNewName);
        }

        await fetch(`${API_BASE_URL}/update/${encodeURIComponent(fileName)}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ name: fullNewName })
        });

        return true;
    } catch (e) {
        console.log(e);
        return false;
    }
}
