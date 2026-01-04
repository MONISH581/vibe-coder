import { useState } from "react";
import { Sidebar } from "./components/Sidebar";
import { ChatArea } from "./components/ChatArea";
import { ArtifactPreview } from "./components/ArtifactPreview";

export default function App() {
  const [files, setFiles] = useState<any>(null);

  return (
    // Ensure h-screen is used so the app doesn't have 0 height
    <div className="h-screen w-full flex bg-[#FBF9F7] overflow-hidden">
      <Sidebar />
      <main className="flex-1 flex overflow-hidden">
        {/* Chat Side */}
        <div className="w-[450px] border-r border-stone-200 flex flex-col bg-[#FBF9F7] z-10 shadow-sm">
          <ChatArea onGenerated={setFiles} />
        </div>
        {/* Preview Side */}
        <div className="flex-1 bg-[#F5F2F0] p-8 flex flex-col">
          <div className="flex-1 bg-white rounded-[2.5rem] shadow-2xl border border-stone-200/50 overflow-hidden">
            <ArtifactPreview files={files} />
          </div>
        </div>
      </main>
    </div>
  );
}