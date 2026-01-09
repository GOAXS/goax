import { Folder, File, FileCode, FileJson, FileText, Image as FileImage, ChevronDown, ChevronRight } from 'lucide-react'

export default function FileTreeRenderer({
  tree,
  expandedFolders,
  onToggleFolder,
  onFileClick,
  onContextMenu,
  path = ''
}) {
  const getFileIcon = (filename) => {
    const ext = filename.split('.').pop().toLowerCase()
    const iconProps = "w-4 h-4"
    
    if (ext === 'jsx' || ext === 'js' || ext === 'ts' || ext === 'tsx')
      return <FileCode className={`${iconProps} text-blue-400`} />
    if (ext === 'py')
      return <FileCode className={`${iconProps} text-yellow-400`} />
    if (ext === 'json')
      return <FileJson className={`${iconProps} text-green-400`} />
    if (ext === 'txt' || ext === 'md')
      return <FileText className={`${iconProps} text-slate-400`} />
    if (ext === 'css' || ext === 'html')
      return <FileCode className={`${iconProps} text-purple-400`} />
    if (ext === 'png' || ext === 'jpg' || ext === 'jpeg' || ext === 'gif')
      return <FileImage className={`${iconProps} text-pink-400`} />
    return <File className={`${iconProps} text-slate-500`} />
  }

  if (!tree || typeof tree !== 'object') return null
  
  // Handle empty tree
  const entries = Object.entries(tree)
  if (entries.length === 0) {
    return <div className="text-slate-500 text-sm p-2">No files found</div>
  }

  return entries.map(([name, content]) => {
    const fullPath = path ? `${path}/${name}` : name
    // Check if it's a folder: it's an object but not the file info object
    const isFolder = content !== null && typeof content === 'object' && !content.type
    const isExpanded = expandedFolders.includes(fullPath)

    return (
      <div key={fullPath} className="select-none">
        <div
          className="flex items-center gap-1 py-1 px-2 hover:bg-slate-800 cursor-pointer rounded group"
          onClick={() => isFolder ? onToggleFolder(fullPath) : onFileClick(name, fullPath)}
          onContextMenu={(e) => {
            e.preventDefault()
            onContextMenu({ x: e.clientX, y: e.clientY, target: { name, path: fullPath, isFolder } })
          }}
        >
          {isFolder ? (
            <>
              {isExpanded ?
                <ChevronDown className="w-4 h-4 text-slate-500" /> :
                <ChevronRight className="w-4 h-4 text-slate-500" />
              }
              <Folder className="w-4 h-4 text-purple-400" />
            </>
          ) : (
            <>
              <div className="w-4" />
              {getFileIcon(name)}
            </>
          )}
          <span className="text-sm text-slate-300 group-hover:text-white break-words max-w-[180px]">
            {name}
          </span>
        </div>

        {isFolder && isExpanded && (
          <div className="ml-4 border-l border-slate-700 pl-2">
            <FileTreeRenderer
              tree={content}
              expandedFolders={expandedFolders}
              onToggleFolder={onToggleFolder}
              onFileClick={onFileClick}
              onContextMenu={onContextMenu}
              path={fullPath}
            />
          </div>
        )}
      </div>
    )
  })
}
