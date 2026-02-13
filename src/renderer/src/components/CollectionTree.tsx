import { useState } from 'react'
import type { CollectionItem, Collection, RequestConfig } from '../types'
import { METHOD_COLORS, createEmptyRequest } from '../types'
import { useSettings } from '../contexts/SettingsContext'

interface CollectionTreeProps {
  collections: Collection[]
  onUpdateCollections: (collections: Collection[]) => void
  onOpenRequest: (request: RequestConfig) => void
  onExportCollection: (collection: Collection) => void
  onImportCollection: () => void
}

function TreeItem({
  item,
  depth,
  onToggle,
  onRename,
  onDelete,
  onAddFolder,
  onAddRequest,
  onOpenRequest
}: {
  item: CollectionItem
  depth: number
  onToggle: (id: string) => void
  onRename: (id: string, name: string) => void
  onDelete: (id: string) => void
  onAddFolder: (parentId: string) => void
  onAddRequest: (parentId: string) => void
  onOpenRequest: (request: RequestConfig) => void
}): React.JSX.Element {
  const { t } = useSettings()
  const [editing, setEditing] = useState(false)
  const [editName, setEditName] = useState(item.name)
  const [showMenu, setShowMenu] = useState(false)

  const handleRename = (): void => {
    if (editName.trim()) {
      onRename(item.id, editName.trim())
    }
    setEditing(false)
  }

  return (
    <div>
      <div
        className="group flex items-center gap-1.5 py-1.5 pr-2 rounded-md hover:bg-dark-surface-hover [body.light_&]:hover:bg-light-surface-hover transition-colors cursor-pointer relative"
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
        onClick={() => {
          if (item.type === 'folder') onToggle(item.id)
          else if (item.request) onOpenRequest(item.request)
        }}
        onContextMenu={(e) => {
          e.preventDefault()
          setShowMenu(true)
        }}
      >
        {item.type === 'folder' ? (
          <svg
            className="w-3.5 h-3.5 text-dark-text-secondary [body.light_&]:text-light-text-secondary shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            {item.expanded ? (
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            )}
          </svg>
        ) : (
          <span
            className={`text-[9px] font-bold shrink-0 w-[30px] ${item.request ? METHOD_COLORS[item.request.method] : 'text-dark-text-secondary'}`}
          >
            {item.request?.method || 'GET'}
          </span>
        )}

        {editing ? (
          <input
            autoFocus
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            onBlur={handleRename}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleRename()
              if (e.key === 'Escape') setEditing(false)
            }}
            onClick={(e) => e.stopPropagation()}
            className="flex-1 px-1 py-0 text-xs bg-dark-bg border border-dark-accent rounded text-dark-text [body.light_&]:bg-light-bg [body.light_&]:text-light-text outline-none"
          />
        ) : (
          <span className="flex-1 text-xs truncate text-dark-text [body.light_&]:text-light-text">
            {item.name}
          </span>
        )}

        {showMenu && (
          <>
            <div className="fixed inset-0 z-30" onClick={() => setShowMenu(false)} />
            <div className="absolute z-40 right-0 top-full mt-1 w-40 py-1 rounded-lg border border-dark-border bg-dark-surface shadow-xl [body.light_&]:bg-light-surface [body.light_&]:border-light-border">
              {item.type === 'folder' && (
                <>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      onAddRequest(item.id)
                      setShowMenu(false)
                    }}
                    className="w-full text-left px-3 py-1.5 text-xs hover:bg-dark-surface-hover [body.light_&]:hover:bg-light-surface-hover text-dark-text [body.light_&]:text-light-text"
                  >
                    {t('newRequestPlus')}
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      onAddFolder(item.id)
                      setShowMenu(false)
                    }}
                    className="w-full text-left px-3 py-1.5 text-xs hover:bg-dark-surface-hover [body.light_&]:hover:bg-light-surface-hover text-dark-text [body.light_&]:text-light-text"
                  >
                    {t('newFolderPlus')}
                  </button>
                </>
              )}
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  setEditing(true)
                  setEditName(item.name)
                  setShowMenu(false)
                }}
                className="w-full text-left px-3 py-1.5 text-xs hover:bg-dark-surface-hover [body.light_&]:hover:bg-light-surface-hover text-dark-text [body.light_&]:text-light-text"
              >
                {t('rename')}
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  onDelete(item.id)
                  setShowMenu(false)
                }}
                className="w-full text-left px-3 py-1.5 text-xs hover:bg-dark-surface-hover [body.light_&]:hover:bg-light-surface-hover text-method-delete"
              >
                {t('delete')}
              </button>
            </div>
          </>
        )}
      </div>

      {item.type === 'folder' && item.expanded && item.children && (
        <div>
          {item.children.map((child) => (
            <TreeItem
              key={child.id}
              item={child}
              depth={depth + 1}
              onToggle={onToggle}
              onRename={onRename}
              onDelete={onDelete}
              onAddFolder={onAddFolder}
              onAddRequest={onAddRequest}
              onOpenRequest={onOpenRequest}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function updateItemInTree(
  items: CollectionItem[],
  id: string,
  updater: (item: CollectionItem) => CollectionItem
): CollectionItem[] {
  return items.map((item) => {
    if (item.id === id) return updater(item)
    if (item.children)
      return { ...item, children: updateItemInTree(item.children, id, updater) }
    return item
  })
}

function deleteItemFromTree(items: CollectionItem[], id: string): CollectionItem[] {
  return items
    .filter((item) => item.id !== id)
    .map((item) => {
      if (item.children)
        return { ...item, children: deleteItemFromTree(item.children, id) }
      return item
    })
}

function addChildToTree(
  items: CollectionItem[],
  parentId: string,
  child: CollectionItem
): CollectionItem[] {
  return items.map((item) => {
    if (item.id === parentId && item.type === 'folder') {
      return { ...item, children: [...(item.children || []), child], expanded: true }
    }
    if (item.children)
      return { ...item, children: addChildToTree(item.children, parentId, child) }
    return item
  })
}

export default function CollectionTree({
  collections,
  onUpdateCollections,
  onOpenRequest,
  onExportCollection,
  onImportCollection
}: CollectionTreeProps): React.JSX.Element {
  const { t } = useSettings()
  const [addingCollection, setAddingCollection] = useState(false)
  const [newCollectionName, setNewCollectionName] = useState('')

  const handleAddCollection = (): void => {
    if (newCollectionName.trim()) {
      const col: Collection = {
        id: crypto.randomUUID(),
        name: newCollectionName.trim(),
        items: [],
        expanded: true
      }
      onUpdateCollections([...collections, col])
    }
    setNewCollectionName('')
    setAddingCollection(false)
  }

  const toggleItem = (colId: string, itemId: string): void => {
    onUpdateCollections(
      collections.map((c) =>
        c.id === colId
          ? {
              ...c,
              items: updateItemInTree(c.items, itemId, (i) => ({
                ...i,
                expanded: !i.expanded
              }))
            }
          : c
      )
    )
  }

  const renameItem = (colId: string, itemId: string, name: string): void => {
    onUpdateCollections(
      collections.map((c) =>
        c.id === colId
          ? { ...c, items: updateItemInTree(c.items, itemId, (i) => ({ ...i, name })) }
          : c
      )
    )
  }

  const deleteItem = (colId: string, itemId: string): void => {
    onUpdateCollections(
      collections.map((c) =>
        c.id === colId ? { ...c, items: deleteItemFromTree(c.items, itemId) } : c
      )
    )
  }

  const addFolder = (colId: string, parentId: string): void => {
    const folder: CollectionItem = {
      id: crypto.randomUUID(),
      name: t('newFolder'),
      type: 'folder',
      children: [],
      expanded: true
    }
    onUpdateCollections(
      collections.map((c) =>
        c.id === colId ? { ...c, items: addChildToTree(c.items, parentId, folder) } : c
      )
    )
  }

  const addRequest = (colId: string, parentId: string): void => {
    const req: CollectionItem = {
      id: crypto.randomUUID(),
      name: t('newRequestLabel'),
      type: 'request',
      request: createEmptyRequest()
    }
    onUpdateCollections(
      collections.map((c) =>
        c.id === colId ? { ...c, items: addChildToTree(c.items, parentId, req) } : c
      )
    )
  }

  const addRequestToRoot = (colId: string): void => {
    const req: CollectionItem = {
      id: crypto.randomUUID(),
      name: t('newRequestLabel'),
      type: 'request',
      request: createEmptyRequest()
    }
    onUpdateCollections(
      collections.map((c) =>
        c.id === colId ? { ...c, items: [...c.items, req] } : c
      )
    )
  }

  const addFolderToRoot = (colId: string): void => {
    const folder: CollectionItem = {
      id: crypto.randomUUID(),
      name: t('newFolder'),
      type: 'folder',
      children: [],
      expanded: true
    }
    onUpdateCollections(
      collections.map((c) =>
        c.id === colId ? { ...c, items: [...c.items, folder] } : c
      )
    )
  }

  return (
    <div className="flex flex-col">
      {collections.map((col) => (
        <div key={col.id} className="mb-1">
          <CollectionHeader
            collection={col}
            onToggle={() =>
              onUpdateCollections(
                collections.map((c) =>
                  c.id === col.id ? { ...c, expanded: !c.expanded } : c
                )
              )
            }
            onRename={(name) =>
              onUpdateCollections(
                collections.map((c) => (c.id === col.id ? { ...c, name } : c))
              )
            }
            onDelete={() =>
              onUpdateCollections(collections.filter((c) => c.id !== col.id))
            }
            onAddRequest={() => addRequestToRoot(col.id)}
            onAddFolder={() => addFolderToRoot(col.id)}
            onExport={() => onExportCollection(col)}
          />

          {col.expanded && (
            <div className="ml-1">
              {col.items.map((item) => (
                <TreeItem
                  key={item.id}
                  item={item}
                  depth={1}
                  onToggle={(id) => toggleItem(col.id, id)}
                  onRename={(id, name) => renameItem(col.id, id, name)}
                  onDelete={(id) => deleteItem(col.id, id)}
                  onAddFolder={(parentId) => addFolder(col.id, parentId)}
                  onAddRequest={(parentId) => addRequest(col.id, parentId)}
                  onOpenRequest={onOpenRequest}
                />
              ))}
              {col.items.length === 0 && (
                <p className="text-[10px] text-dark-text-secondary [body.light_&]:text-light-text-secondary pl-6 py-2">
                  {t('emptyCollection')}
                </p>
              )}
            </div>
          )}
        </div>
      ))}

      {addingCollection ? (
        <div className="flex items-center gap-1 px-2 py-1">
          <input
            autoFocus
            value={newCollectionName}
            onChange={(e) => setNewCollectionName(e.target.value)}
            onBlur={handleAddCollection}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAddCollection()
              if (e.key === 'Escape') setAddingCollection(false)
            }}
            placeholder={t('namePlaceholder')}
            className="flex-1 px-2 py-1 text-xs bg-dark-bg border border-dark-accent rounded text-dark-text [body.light_&]:bg-light-bg [body.light_&]:text-light-text outline-none"
          />
        </div>
      ) : (
        <div className="flex items-center gap-2 px-2 pt-2">
          <button
            onClick={() => setAddingCollection(true)}
            className="flex items-center gap-1.5 px-2 py-1 text-[11px] text-dark-text-secondary hover:text-dark-accent [body.light_&]:text-light-text-secondary [body.light_&]:hover:text-light-accent transition-colors"
          >
            <svg
              className="w-3 h-3"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            {t('newCollection')}
          </button>
          <button
            onClick={onImportCollection}
            className="flex items-center gap-1.5 px-2 py-1 text-[11px] text-dark-text-secondary hover:text-dark-accent [body.light_&]:text-light-text-secondary [body.light_&]:hover:text-light-accent transition-colors"
          >
            {t('import')}
          </button>
        </div>
      )}
    </div>
  )
}

function CollectionHeader({
  collection,
  onToggle,
  onRename,
  onDelete,
  onAddRequest,
  onAddFolder,
  onExport
}: {
  collection: Collection
  onToggle: () => void
  onRename: (name: string) => void
  onDelete: () => void
  onAddRequest: () => void
  onAddFolder: () => void
  onExport: () => void
}): React.JSX.Element {
  const { t } = useSettings()
  const [showMenu, setShowMenu] = useState(false)
  const [editing, setEditing] = useState(false)
  const [editName, setEditName] = useState(collection.name)

  const handleRename = (): void => {
    if (editName.trim()) onRename(editName.trim())
    setEditing(false)
  }

  return (
    <div
      className="group flex items-center gap-1.5 px-2 py-2 rounded-md hover:bg-dark-surface-hover [body.light_&]:hover:bg-light-surface-hover transition-colors cursor-pointer relative"
      onClick={onToggle}
      onContextMenu={(e) => {
        e.preventDefault()
        setShowMenu(true)
      }}
    >
      <svg
        className="w-3 h-3 text-dark-text-secondary [body.light_&]:text-light-text-secondary"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        {collection.expanded ? (
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        ) : (
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        )}
      </svg>
      <svg
        className="w-3.5 h-3.5 text-dark-accent shrink-0"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
        />
      </svg>

      {editing ? (
        <input
          autoFocus
          value={editName}
          onChange={(e) => setEditName(e.target.value)}
          onBlur={handleRename}
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleRename()
            if (e.key === 'Escape') setEditing(false)
          }}
          className="flex-1 px-1 py-0 text-xs font-semibold bg-dark-bg border border-dark-accent rounded text-dark-text [body.light_&]:bg-light-bg [body.light_&]:text-light-text outline-none"
        />
      ) : (
        <span className="flex-1 text-xs font-semibold truncate text-dark-text [body.light_&]:text-light-text">
          {collection.name}
        </span>
      )}

      {showMenu && (
        <>
          <div
            className="fixed inset-0 z-30"
            onClick={(e) => {
              e.stopPropagation()
              setShowMenu(false)
            }}
          />
          <div className="absolute z-40 right-0 top-full mt-1 w-40 py-1 rounded-lg border border-dark-border bg-dark-surface shadow-xl [body.light_&]:bg-light-surface [body.light_&]:border-light-border">
            <button
              onClick={(e) => {
                e.stopPropagation()
                onAddRequest()
                setShowMenu(false)
              }}
              className="w-full text-left px-3 py-1.5 text-xs hover:bg-dark-surface-hover [body.light_&]:hover:bg-light-surface-hover text-dark-text [body.light_&]:text-light-text"
            >
              {t('newRequestPlus')}
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation()
                onAddFolder()
                setShowMenu(false)
              }}
              className="w-full text-left px-3 py-1.5 text-xs hover:bg-dark-surface-hover [body.light_&]:hover:bg-light-surface-hover text-dark-text [body.light_&]:text-light-text"
            >
              {t('newFolderPlus')}
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation()
                setEditing(true)
                setEditName(collection.name)
                setShowMenu(false)
              }}
              className="w-full text-left px-3 py-1.5 text-xs hover:bg-dark-surface-hover [body.light_&]:hover:bg-light-surface-hover text-dark-text [body.light_&]:text-light-text"
            >
              {t('rename')}
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation()
                onExport()
                setShowMenu(false)
              }}
              className="w-full text-left px-3 py-1.5 text-xs hover:bg-dark-surface-hover [body.light_&]:hover:bg-light-surface-hover text-dark-text [body.light_&]:text-light-text"
            >
              {t('export')}
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation()
                onDelete()
                setShowMenu(false)
              }}
              className="w-full text-left px-3 py-1.5 text-xs hover:bg-dark-surface-hover [body.light_&]:hover:bg-light-surface-hover text-method-delete"
            >
              {t('delete')}
            </button>
          </div>
        </>
      )}
    </div>
  )
}
