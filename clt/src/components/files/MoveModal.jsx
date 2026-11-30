
import { useEffect, useState } from 'react'
import { useDrive } from '../../hooks/useDrive'
import { Modal } from '../ui/Modal'
import { HardDriveIcon, LucideFolder } from 'lucide-react'
import api from '../../config/api'
import { Button } from '../ui/Button'

const MoveModal = ({ item, isOpen, onClose }) => {

    const [availableFolders, setAvailableFolders] = useState([])
    const [selectedFolderId, setSelectedFolder] = useState(null)
    const [isMoving, setIsMoving] = useState(false)
    const [error, setError] = useState('')

    const { moveItem } = useDrive()

    // Fetch available folders
    useEffect(() => {
        if (!isOpen) return

        const fetchFolders = async () => {
            try {
                const { data } = await api.get("/api/folders")

                // Exclude the current folder if the item is a folder
                const filtered = (data.folders || []).filter(
                    (f) => item?.item_type !== "folder" || f.id !== item.id
                )

                setAvailableFolders(filtered)

            } catch (err) {
                console.error("Error fetching folders:", err)
                setError("Failed to load folders.")
            }
        }

        fetchFolders()

    }, [item, isOpen])

    // Move item
    const handleMove = async () => {
        if (!item || isMoving) return

        try {
            setIsMoving(true)
            setError('')

            await moveItem(item, selectedFolderId)

            onClose()

        } catch (err) {
            console.error("Error moving item:", err)
            setError("Failed to move item. Please try again.")

        } finally {
            setIsMoving(false)
        }
    }

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={`Move "${item?.name || ''}"`}
        >
            <div className="space-y-4">

                <p className="text-xs font-medium text-slate-500">
                    Select destination folder:
                </p>

                <div className="bg-slate-50 border border-slate-200 rounded-xl
                    max-h-60 overflow-y-auto divide-y divide-slate-200 p-1">

                    {/* Root folder */}
                    <button
                        onClick={() => setSelectedFolder(null)}
                        type="button"
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm
                        font-medium transition ${
                            selectedFolderId === null
                                ? "bg-orange-50 text-orange-700 border border-orange-200 font-semibold"
                                : "text-slate-700 hover:bg-slate-100"
                        }`}
                    >
                        <HardDriveIcon className="size-4 text-orange-600" />
                        <span>My Drive (Root)</span>
                    </button>

                    {/* SubFolders List */}
                    {availableFolders.map((folder) => (
                        <button
                            key={folder.id}
                            onClick={() => setSelectedFolder(folder.id)}
                            type="button"
                            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm
                            font-medium transition ${
                                selectedFolderId === folder.id
                                    ? "bg-orange-50 text-orange-700 border border-orange-200 font-semibold"
                                    : "text-slate-700 hover:bg-slate-100"
                            }`}
                        >
                            <LucideFolder className="size-4 text-orange-600 fill-orange-500/20" />
                            <span className="truncate">{folder.name}</span>
                        </button>
                    ))}

                </div>

                {/* Error message */}
                {error && (
                    <p className="text-sm text-red-500">
                        {error}
                    </p>
                )}

                {/* Actions */}
                <div className="flex items-center justify-end gap-3 pt-2">

                    <Button
                        variant="ghost"
                        onClick={onClose}
                        type="button"
                    >
                        Cancel
                    </Button>

                    <Button
                        variant="primary"
                        isLoading={isMoving}
                        onClick={handleMove}
                        disabled={!item || isMoving}
                    >
                        Move Here
                    </Button>

                </div>
            </div>
        </Modal>
    )
}

export default MoveModal
