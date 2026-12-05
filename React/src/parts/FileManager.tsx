import { useCallback, useEffect, useState } from "react";
import Pagination from "@mui/material/Pagination";
import ComboBox from "./micro/combo";
import upload from "../assets/upload.png";
import trash from "../assets/trash.png";
import edit from "../assets/edit.png";
import download from "../assets/download.png";
import share from "../assets/share.png";
import zoom from "../assets/zoom.png";
import sort from "../assets/sort.png";
import resetOrClose from "../assets/reset-or-close.png";
import fileIcon from "../assets/file-icon.png";
import fileApprove from "../assets/file-aprove.png";
import fileDeclined from "../assets/file-decline.png";
import UploadMultipleButton from "../helpers/uploadFiles";
import getFiles from "../api/getFiles";
import limitFiles from "../helpers/limitFiles";
import getFilesCount from "../api/getFilesCount";
import handleDownload from "../api/downloadFile";
import shortenFileName from "../helpers/shortFileName";
import { removeFileExtension } from "../helpers/fileExtension";
import renameFile from "../api/renameFile";
import deleteFile from "../api/deleteFile";
import { bulkDownload } from "../api/bulkDownload";
import bulkRenameFiles from "../api/bulkRename";
import bulkDelete from "../api/bulkDelete";

interface FileRecord {
    id: number;
    name: string;
    path?: string;
    uploaded_at?: string;
}

export default function FileManager() {
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(() => limitFiles(window.innerWidth));
    const [sortValue, setSort] = useState<string>("name");
    const [orderValue, setOrderValue] = useState<"asc" | "desc">("desc");
    const [filesData, setFilesData] = useState<FileRecord[]>([]);
    const [pageAmount, setPageAmount] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const [groupOperation, setGroupOperation] = useState(false);

    const [editingFileId, setEditingFileId] = useState<number | null>(null);
    const [editingName, setEditingName] = useState<string>("");

    const [bulkEditOpen, setBulkEditOpen] = useState(false);
    const [bulkPrefix, setBulkPrefix] = useState("");

    useEffect(() => {
        const handleResize = () => {
            setPageSize(limitFiles(window.innerWidth));
        };
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    const fetchFiles = useCallback(async () => {
        setIsLoading(true);
        try {
            const offset = (page - 1) * pageSize;
            const [files, filesCount] = await Promise.all([
                getFiles(offset, pageSize, sortValue, orderValue),
                getFilesCount(),
            ]);

            const total = typeof filesCount === "number" ? filesCount : 0;
            const totalPages = Math.max(1, Math.ceil(total / pageSize));

            if (page > totalPages) {
                setPage(totalPages);
                return;
            }

            setFilesData(Array.isArray(files) ? files : []);
            setPageAmount(totalPages);
        } catch (error) {
            console.error("Ошибка при загрузке файлов:", error);
        } finally {
            setIsLoading(false);
        }
    }, [page, pageSize, sortValue, orderValue]);

    useEffect(() => {
        fetchFiles();
    }, [fetchFiles]);

    const handleUploadClick = async () => {
        try {
            const uploadResult = await UploadMultipleButton();
            if (uploadResult && uploadResult.length > 0) {
                await fetchFiles();
            }
        } catch (error) {
            console.error("Ошибка при загрузке файлов:", error);
        }
    };

    const handleChange = (_event: React.ChangeEvent<unknown>, value: number) => {
        setEditingFileId(null);
        setPage(value);
    };

    const handleComboBoxChange = (value: string) => {
        setSort(value || "name");
        setPage(1);
    };

    const handleOrderChange = () => {
        setOrderValue((prev) => (prev === "asc" ? "desc" : "asc"));
    };

    const handleClickEdit = (file: FileRecord) => {
        if (editingFileId === file.id) {
            setEditingFileId(null);
            setEditingName("");
        } else {
            setEditingFileId(file.id);
            setEditingName(removeFileExtension(file.name));
        }
    };

    const handleSaveRename = async (file: FileRecord) => {
        const trimmed = editingName.trim();
        if (editingFileId !== file.id || !trimmed) {
            setEditingFileId(null);
            return;
        }

        const ok = await renameFile(file.name, trimmed);
        setEditingFileId(null);
        setEditingName("");
        if (ok) {
            await fetchFiles();
        }
    };

    const deleteFileHandler = async (fileName: string) => {
        if (!fileName) return;
        const ok = await deleteFile(fileName);
        if (ok) {
            if (editingFileId !== null) {
                setEditingFileId(null);
            }
            await fetchFiles();
        }
    };

    const changeGroupOperationStatusHandler = () => {
        setGroupOperation((prev) => !prev);
    };

    const handleBulkDownload = async () => {
        if (!groupOperation) return;
        await bulkDownload((page - 1) * pageSize, pageSize);
    };

    const submitBulkRename = async () => {
        const trimmed = bulkPrefix.trim();
        setBulkEditOpen(false);
        if (!trimmed) return;

        try {
            await bulkRenameFiles((page - 1) * pageSize, pageSize, trimmed, sortValue, orderValue);
            setBulkPrefix("");
            await fetchFiles();
        } catch (error) {
            console.error("Ошибка массового переименования:", error);
        }
    };

    const handleClickBulkEdit = async () => {
        if (!bulkEditOpen) {
            setBulkEditOpen(true);
            return;
        }
        await submitBulkRename();
    };

    const handleBulkDelete = async () => {
        if (!groupOperation) return;
        try {
            await bulkDelete((page - 1) * pageSize, pageSize, sortValue, orderValue);
            setEditingFileId(null);
            await fetchFiles();
        } catch (error) {
            console.error("Ошибка массового удаления:", error);
        }
    };

    const handleResetAllFilters = () => {
        setSort("name");
        setOrderValue("desc");
        setPage(1);
    };

    return (
        <div className="file-manager">
            <div className="instrument-panel">
                <div className="instruments">
                    <label
                        className="custom-container"
                        title={groupOperation ? "Disable bulk actions for page" : "Select page for bulk actions"}
                    >
                        <input
                            checked={groupOperation}
                            onChange={changeGroupOperationStatusHandler}
                            type="checkbox"
                        />
                        <span className="checkmark"></span>
                    </label>

                    <div className="main-instruments">
                        <div className="instrument-container" onClick={handleUploadClick} title="Upload files">
                            <img src={upload} alt="Upload" className="instrument-icon" />
                        </div>
                        <div
                            className={`instrument-container ${!groupOperation ? "instrument-disabled" : ""}`}
                            onClick={handleBulkDelete}
                            title={groupOperation ? "Delete all files on current page" : "Check the box first to enable bulk delete"}
                        >
                            <img src={trash} alt="Bulk delete" className="instrument-icon" />
                        </div>
                        <div className="instrument-container edit" title="Bulk rename files on current page">
                            <input
                                type="text"
                                className={`bulk-edit-field ${bulkEditOpen ? "active" : ""}`}
                                placeholder="Prefix..."
                                value={bulkPrefix}
                                onChange={(e) => setBulkPrefix(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                        submitBulkRename();
                                    } else if (e.key === "Escape") {
                                        setBulkEditOpen(false);
                                    }
                                }}
                            />
                            <img src={edit} alt="Bulk rename" className="instrument-icon" onClick={handleClickBulkEdit} />
                        </div>
                        <div
                            className={`instrument-container ${!groupOperation ? "instrument-disabled" : ""}`}
                            onClick={handleBulkDownload}
                            title={groupOperation ? "Download current page as ZIP" : "Check the box first to enable bulk ZIP download"}
                        >
                            <img src={download} alt="Bulk download ZIP" className="instrument-icon" />
                        </div>
                        <div className="instrument-container" title="Share">
                            <img src={share} alt="Share" className="instrument-icon" />
                        </div>
                        <div className="instrument-container" title="Preview">
                            <img src={zoom} alt="Preview" className="instrument-icon" />
                        </div>
                    </div>
                </div>
                <div className="filter">
                    <div className="main-filter-container">
                        <ComboBox onChange={handleComboBoxChange} value={sortValue} />
                        <div
                            onClick={handleOrderChange}
                            className={`sort-container ${orderValue === "asc" ? "active" : ""}`}
                            title={orderValue === "asc" ? "Sort: Ascending (click to reverse)" : "Sort: Descending (click to reverse)"}
                        >
                            <img src={sort} alt="Toggle sort order" className="sort" />
                        </div>
                    </div>
                    <div
                        className="decline-all-filters-container"
                        onClick={handleResetAllFilters}
                        title="Reset sorting"
                    >
                        <img src={resetOrClose} alt="Reset filters" className="decline-all-filters" />
                    </div>
                </div>
            </div>

            <div className="file-list">
                {isLoading ? (
                    <div className="loading-indicator">Завантаження файлів...</div>
                ) : filesData.length > 0 ? (
                    filesData.map((file) => {
                        const isEditing = editingFileId === file.id;
                        return (
                            <div
                                key={file.id}
                                className={`file-item ${groupOperation ? "bulk-selected" : ""} ${isEditing ? "editing" : ""}`}
                            >
                                <div className="aproove-block">
                                    <img
                                        src={fileApprove}
                                        onClick={() => handleSaveRename(file)}
                                        alt="Save rename"
                                        title={isEditing ? "Save new name" : "Confirm"}
                                        className="file-icon-add file-approve"
                                    />
                                    <img
                                        src={fileDeclined}
                                        onClick={() => {
                                            if (isEditing) {
                                                setEditingFileId(null);
                                                setEditingName("");
                                            } else {
                                                deleteFileHandler(file.name);
                                            }
                                        }}
                                        alt={isEditing ? "Cancel rename" : "Delete file"}
                                        title={isEditing ? "Cancel rename" : "Delete file"}
                                        className="file-icon-add file-delete"
                                    />
                                </div>
                                <div className="main-information">
                                    <img src={fileIcon} alt="" className="file-icon" />
                                    <div className="file-name-and-edit-field">
                                        <div
                                            className={`file-name ${isEditing ? "unactive" : ""}`}
                                            title={file.name}
                                        >
                                            {shortenFileName(file.name)}
                                        </div>
                                        <input
                                            type="text"
                                            className={`edit-field ${isEditing ? "active" : ""}`}
                                            placeholder={removeFileExtension(file.name)}
                                            value={isEditing ? editingName : ""}
                                            autoFocus={isEditing}
                                            onChange={(e) => setEditingName(e.target.value)}
                                            onKeyDown={(e) => {
                                                if (e.key === "Enter") {
                                                    handleSaveRename(file);
                                                } else if (e.key === "Escape") {
                                                    setEditingFileId(null);
                                                    setEditingName("");
                                                }
                                            }}
                                        />
                                    </div>
                                </div>
                                <div className="toolkit-block">
                                    <div
                                        className="instrument-container"
                                        onClick={() => handleDownload(file.name)}
                                        title={`Download ${file.name}`}
                                    >
                                        <img src={download} alt="Download" className="file-intsrument instrument-download" />
                                    </div>
                                    <div className="instrument-container" title="Share">
                                        <img src={share} alt="Share" className="file-intsrument instrument-share" />
                                    </div>
                                    <div
                                        className="instrument-container"
                                        onClick={() => handleClickEdit(file)}
                                        title={`Rename ${file.name}`}
                                    >
                                        <img src={edit} alt="Rename" className="file-intsrument instrument-edit" />
                                    </div>
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <div className="no-files-message">
                        Наразі немає файлів в системі. Завантажте їх за допомогою кнопки &quot;Завантажити&quot;.
                    </div>
                )}
            </div>

            <div className="navigation">
                <Pagination
                    count={pageAmount}
                    page={page}
                    onChange={handleChange}
                    siblingCount={1}
                    boundaryCount={1}
                    variant="text"
                    shape="rounded"
                    size="large"
                    color="standard"
                />
            </div>
        </div>
    );
}
