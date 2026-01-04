import { useState } from "react";
import {
  ResizablePanel,
  ResizablePanelGroup,
  ResizableHandle,
} from "@/components/ui/resizable";
import { Sidebar } from "@/components/Sidebar";
import { ChatArea } from "@/components/ChatArea";
import { ArtifactPreview } from "@/components/ArtifactPreview";

export default function Home() {
  const [files, setFiles] = useState<any>(null);
  const [chatId, setChatId] = useState(0);

  // This function resets everything for a fresh start
  const handleNewProject = () => {
    setFiles(null);
    setChatId(prev => prev + 1);
  };

  return (
    <div className="h-screen w-full bg-background text-foreground overflow-hidden">
      <ResizablePanelGroup direction="horizontal">
        {/* Left Side: Sidebar */}
        <ResizablePanel
          defaultSize={18}
          minSize={15}
          maxSize={25}
          className="hidden md:block"
        >
          <Sidebar onNewProject={handleNewProject} />
        </ResizablePanel>

        <ResizableHandle className="hidden md:flex" />

        {/* Right Side: Main Workspace */}
        <ResizablePanel defaultSize={82}>
          <ResizablePanelGroup direction="horizontal">
            {/* Middle: Chat Logic */}
            <ResizablePanel defaultSize={40} minSize={30}>
              <ChatArea
                key={chatId}
                onGenerated={setFiles}
              />
            </ResizablePanel>

            <ResizableHandle withHandle />

            {/* Far Right: Code/Live Preview */}
            <ResizablePanel defaultSize={60} minSize={30}>
              <ArtifactPreview files={files} />
            </ResizablePanel>
          </ResizablePanelGroup>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}