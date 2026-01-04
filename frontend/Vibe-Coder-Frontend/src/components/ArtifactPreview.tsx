import { useEffect, useState } from "react";
import {
  SandpackProvider,
  SandpackLayout,
  SandpackCodeEditor,
  SandpackPreview,
  SandpackFileExplorer,
} from "@codesandbox/sandpack-react";
import { Download, RotateCcw, Eye, Code2, Terminal } from "lucide-react";
import JSZip from "jszip";
import { saveAs } from "file-saver";

export function ArtifactPreview({ files }: { files: any }) {
  const [sandpackFiles, setSandpackFiles] = useState<any>({});
  const [view, setView] = useState<"preview" | "code">("preview");

  useEffect(() => {
    if (files) {
      const formattedFiles: any = {};
      Object.keys(files).forEach((path) => {
        // Remove leading slash if present
        const cleanPath = path.startsWith("/") ? path.slice(1) : path;
        formattedFiles[cleanPath] = {
          code: files[path].content,
          active: cleanPath === "App.js" || cleanPath === "index.html",
        };
      });
      setSandpackFiles(formattedFiles);
    }
  }, [files]);

  if (!files || Object.keys(files).length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-zinc-500 bg-[#0a0a0a]">
        <div className="w-16 h-16 mb-4 rounded-xl bg-white/5 flex items-center justify-center">
          <Terminal size={32} className="opacity-20" />
        </div>
        <p className="font-medium">Waiting for your vibe...</p>
        <p className="text-xs text-zinc-600 mt-2">Generate a project to see the preview</p>
      </div>
    );
  }

  const downloadZip = async () => {
    const zip = new JSZip();

    // Create folders
    const projectFolder = zip.folder("project");
    const frontend = projectFolder?.folder("frontend");
    const backend = projectFolder?.folder("backend");

    // Add files to frontend
    if (frontend) {
      Object.keys(files).forEach((p) => frontend.file(p, files[p].content));
    }

    // Add placeholder to backend
    if (backend) {
      backend.file("README.md", "# Backend\n\nBackend generation is coming soon!\nCurrently, VibeCoder focuses on high-quality React frontend generation.");
    }

    const blob = await zip.generateAsync({ type: "blob" });

    // Use native download to ensure filename is respected
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "vibe-project.zip";
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  // Detect template based on files
  const isReact = Object.keys(files).some(
    (f) => f.includes("App.js") || f.includes("App.tsx") || f.includes("package.json")
  );

  return (
    <div className="h-full flex flex-col bg-[#0a0a0a] border-l border-white/5">
      {/* Header with Actions */}
      <div className="flex justify-between items-center px-6 py-4 border-b border-white/5 bg-[#0a0a0a]">
        <div className="flex gap-1">
          <div className="px-3 py-1 rounded-full bg-white/5 border border-white/5 text-xs text-zinc-400 font-medium">
            {isReact ? "React Application" : "Static Website"}
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setSandpackFiles({ ...sandpackFiles })}
            className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 transition-all"
            title="Reset Code"
          >
            <RotateCcw size={16} />
          </button>
          <button
            onClick={downloadZip}
            className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 transition-all"
            title="Download ZIP"
          >
            <Download size={16} />
          </button>
        </div>
      </div>

      <SandpackProvider
        template={isReact ? "react" : "static"}
        theme="dark"
        files={sandpackFiles}
        customSetup={{
          dependencies: {
            "react": "^18.3.0",
            "react-dom": "^18.3.0",
            "lucide-react": "^0.344.0",
            "framer-motion": "^11.0.0",
            "recharts": "^2.12.0",
            "clsx": "^2.1.0",
            "tailwind-merge": "^2.2.0",
            "date-fns": "^3.0.0",
            "react-router-dom": "^6.22.0",
            "@radix-ui/react-slot": "^1.0.2",
            "@radix-ui/react-dialog": "^1.0.5",
            "@radix-ui/react-avatar": "^1.0.4",
            "@radix-ui/react-dropdown-menu": "^2.0.6",
            "class-variance-authority": "^0.7.0"
          }
        }}
        options={{
          externalResources: ["https://cdn.tailwindcss.com"],
          classes: {
            "sp-layout": "h-full",
          }
        }}
        style={{ height: "100%", display: "flex", flexDirection: "column" }}
      >
        {/* Tabs */}
        <div className="flex items-center justify-between px-6 py-2 border-b border-white/5 bg-[#0a0a0a]">
          <div className="flex gap-6">
            <button
              onClick={() => setView("preview")}
              className={`flex items-center gap-2 pb-2 text-sm transition-all border-b-2 ${view === "preview" ? "text-primary border-primary" : "text-zinc-500 border-transparent hover:text-zinc-300"}`}
            >
              <Eye size={14} /> Preview
            </button>
            <button
              onClick={() => setView("code")}
              className={`flex items-center gap-2 pb-2 text-sm transition-all border-b-2 ${view === "code" ? "text-primary border-primary" : "text-zinc-500 border-transparent hover:text-zinc-300"}`}
            >
              <Code2 size={14} /> Code
            </button>
          </div>
          {/* Status Indicator */}
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs text-zinc-500">Live Environment</span>
          </div>
        </div>

        <div className="flex-1 overflow-hidden relative bg-[#0a0a0a]">
          <div className={`h-full w-full ${view === "preview" ? "block" : "hidden"}`}>
            <SandpackPreview
              showNavigator={true}
              showRefreshButton={true}
              showOpenInCodeSandbox={false}
              style={{ height: "100%", border: "none" }}
            />
          </div>

          <div className={`h-full w-full ${view === "code" ? "block" : "hidden"}`}>
            <SandpackLayout style={{ height: "100%", border: "none" }}>
              <SandpackFileExplorer style={{ height: "100%", background: "#0a0a0a", borderRight: "1px solid rgba(255,255,255,0.05)" }} />
              <SandpackCodeEditor
                showTabs
                showLineNumbers
                showInlineErrors
                wrapContent
                style={{ height: "100%", fontFamily: "JetBrains Mono" }}
              />
            </SandpackLayout>
          </div>
        </div>
      </SandpackProvider>
    </div>
  );
}
