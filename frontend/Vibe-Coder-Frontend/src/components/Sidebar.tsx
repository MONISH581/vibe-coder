import { Plus, Zap, PanelLeft, User, Settings, Code2 } from "lucide-react";

interface SidebarProps {
  onNewProject?: () => void;
}

export function Sidebar({ onNewProject }: SidebarProps) {
  return (
    <aside className="h-screen w-64 bg-[#0a0a0a] border-r border-white/5 flex flex-col p-6 shrink-0">
      <div className="flex items-center justify-between mb-10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center shadow-[0_0_15px_rgba(124,58,237,0.3)]">
            <Zap size={16} className="text-primary" fill="currentColor" />
          </div>
          <span className="font-bold text-lg tracking-tight text-white">VibeCoder</span>
        </div>
        <PanelLeft size={18} className="text-zinc-500 hover:text-white cursor-pointer transition-colors" />
      </div>

      <button
        onClick={onNewProject}
        className="group w-full flex items-center justify-center gap-2 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/10 px-4 py-3 text-sm font-medium text-white transition-all active:scale-95 mb-8"
      >
        <Plus size={16} className="text-zinc-400 group-hover:text-white transition-colors" />
        New Project
      </button>

      <div className="flex-1 space-y-6 overflow-y-auto">
        <div className="px-2">
          <h3 className="text-[10px] font-bold text-zinc-500 tracking-[0.2em] uppercase mb-4">History</h3>
          <div className="space-y-1">
            <div className="rounded-lg px-3 py-2 bg-primary/10 border border-primary/20 text-sm font-medium text-purple-200">Landing Page Hero</div>
            <div className="rounded-lg px-3 py-2 text-sm text-zinc-500 hover:text-zinc-300 hover:bg-white/5 cursor-pointer transition-colors">User Dashboard</div>
            <div className="rounded-lg px-3 py-2 text-sm text-zinc-500 hover:text-zinc-300 hover:bg-white/5 cursor-pointer transition-colors">E-commerce Shop</div>
          </div>
        </div>
      </div>

      <div className="mt-auto pt-6 border-t border-white/5 space-y-1">
        <div className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-zinc-500 hover:text-zinc-300 cursor-pointer transition-colors rounded-lg hover:bg-white/5">
          <User size={16} /> Profile
        </div>
        <div className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-zinc-500 hover:text-zinc-300 cursor-pointer transition-colors rounded-lg hover:bg-white/5">
          <Settings size={16} /> Settings
        </div>
      </div>
    </aside>
  );
}