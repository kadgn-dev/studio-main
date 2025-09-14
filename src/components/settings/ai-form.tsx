
"use client";


export function AIForm() {
  return (
    <div className="space-y-4">
        <p className="text-sm text-muted-foreground">
            To enable AI-powered features, you need to provide a Google AI Gemini API key.
        </p>
        <div className="p-4 rounded-lg border bg-muted/50">
            <h4 className="font-semibold mb-2">Configuration Steps:</h4>
            <ol className="list-decimal list-inside space-y-2 text-sm">
                <li>
                    Create a new file named <code className="bg-muted px-1 py-0.5 rounded">.env.local</code> in the root directory of your project.
                </li>
                <li>
                    Add the following line to the <code className="bg-muted px-1 py-0.5 rounded">.env.local</code> file, replacing <code className="bg-muted px-1 py-0.5 rounded">YOUR_API_KEY_HERE</code> with your actual Gemini API key:
                </li>
                 <pre className="p-2 mt-2 bg-black text-white rounded-md text-xs overflow-x-auto">
                    GEMINI_API_KEY=YOUR_API_KEY_HERE
                </pre>
                <li>
                    Restart the application for the changes to take effect.
                </li>
            </ol>
        </div>
        <p className="text-xs text-muted-foreground">
            You can obtain a free API key from the <a href="https://aistudio.google.com/" target="_blank" rel="noopener noreferrer" className="underline hover:text-foreground">Google AI Studio</a>. The key is stored locally and is not saved in any database.
        </p>
    </div>
  );
}
