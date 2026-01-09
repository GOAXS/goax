import ChatInterface from './ChatInterface'
import LivePreview from './LivePreview'
import CodePreview from './CodePreview'
import AdminDashboard from './AdminDashboard'
import TestingDashboard from './TestingDashboard'
import DeployPanel from '../DeployPanel'
import ToolsPanel from '../ToolsPanelWrapper'
import VideoStudio from '../VideoStudio'
import FileEditor from '../FileEditor'
import VisualPlanningBoard from '../VisualPlanningBoard'
import PlanningBoardNew from './PlanningBoardNew'
import CloudMarketplace from './CloudMarketplace'
import MigrationAssistant from './MigrationAssistant'
import CostMonitor from './CostMonitor'
import CodeProtectionFlow from './CodeProtectionFlow'
import ImportProject from './ImportProject'
import SandboxPanel from './SandboxPanel'
import GitPanel from './GitPanel'

export default function MainContent({
  selectedTool,
  viewMode,
  chatFloating,
  selectedFile,
  openFiles,
  onSwitchFile,
  onCloseFile,
  previewHtml
}) {
  return (
    <div className="flex-1 overflow-hidden relative">
      {viewMode === 'chat' && !chatFloating && <ChatInterface />}
      {viewMode === 'visual-editor' && <CodePreview />}
      {viewMode === 'preview' && <LivePreview />}
      {viewMode === 'admin' && <AdminDashboard />}
      {viewMode === 'testing' && <TestingDashboard />}
      {viewMode === 'deploy' && <DeployPanel />}
      {viewMode === 'marketplace' && <CloudMarketplace onClose={() => {}} onSelectProvider={() => {}} />}
      {viewMode === 'migration' && <MigrationAssistant onClose={() => {}} />}
      {viewMode === 'cost-monitor' && <CostMonitor />}
      {viewMode === 'protection' && <CodeProtectionFlow onClose={() => {}} />}
      {viewMode === 'import-project' && <ImportProject onClose={() => {}} />}
      {viewMode === 'sandbox' && <SandboxPanel />}
      {viewMode === 'git' && <GitPanel />}
      {viewMode === 'tools' && <ToolsPanel tool={selectedTool} />}
      {viewMode === 'videos' && <VideoStudio />}
      {viewMode === 'planning' && <VisualPlanningBoard />}
      {viewMode === 'planning-new' && <PlanningBoardNew />}
      {viewMode === 'file-editor' && selectedFile && (
        <FileEditor
          file={selectedFile}
          openFiles={openFiles}
          onSwitchFile={onSwitchFile}
          onClose={onCloseFile}
        />
      )}
    </div>
  )
}
