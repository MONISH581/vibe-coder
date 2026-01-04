import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";

/* -----------------------------------------
   PromptCraft – 404 Page
------------------------------------------ */

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background">
      <Card className="w-full max-w-md mx-4">
        <CardContent className="pt-6 text-center space-y-4">
          <div className="flex items-center justify-center gap-2">
            <AlertCircle className="h-8 w-8 text-destructive" />
            <h1 className="text-2xl font-semibold tracking-tight">
              Page Not Found
            </h1>
          </div>

          <p className="text-sm text-muted-foreground">
            The page you’re looking for doesn’t exist or was moved.
          </p>

          <p className="text-xs text-muted-foreground/70">
            PromptCraft workspace routing error
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
