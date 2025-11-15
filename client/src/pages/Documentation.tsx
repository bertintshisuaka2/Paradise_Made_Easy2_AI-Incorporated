import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Lock, BookOpen, FileText, Rocket } from "lucide-react";
import { Streamdown } from "streamdown";

export default function Documentation() {
  const [pin, setPin] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState<"explanation" | "readme" | "deployment">("explanation");

  const { data: docs, isLoading } = trpc.docs.getContent.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === "0222") {
      setIsAuthenticated(true);
      setError("");
    } else {
      setError("Invalid PIN. Please try again.");
      setPin("");
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cyan-50 to-orange-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
          <div className="flex items-center justify-center mb-6">
            <div className="bg-cyan-100 p-4 rounded-full">
              <Lock className="w-12 h-12 text-cyan-600" />
            </div>
          </div>
          
          <h1 className="text-3xl font-bold text-center mb-2 text-gray-800">
            Secure Documentation
          </h1>
          <p className="text-center text-gray-600 mb-8">
            Enter the 4-digit PIN to access project documentation
          </p>

          <form onSubmit={handlePinSubmit} className="space-y-4">
            <div>
              <label htmlFor="pin" className="block text-sm font-medium text-gray-700 mb-2">
                PIN Code
              </label>
              <input
                id="pin"
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
                className="w-full px-4 py-3 text-center text-2xl tracking-widest border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                placeholder="••••"
                autoFocus
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-cyan-500 text-white py-3 rounded-lg font-semibold hover:bg-cyan-600 transition-colors"
            >
              Unlock Documentation
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-gray-500">
            <p>This page contains technical documentation</p>
            <p>and project explanations for authorized users.</p>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading documentation...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-md sticky top-0 z-50">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <BookOpen className="w-8 h-8 text-cyan-500" />
              <div>
                <h1 className="text-2xl font-bold text-gray-800">
                  Paradise Made Easy - Documentation
                </h1>
                <p className="text-sm text-gray-600">Technical documentation and project guide</p>
              </div>
            </div>
            <button
              onClick={() => setIsAuthenticated(false)}
              className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-800 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Lock className="w-4 h-4" />
              Lock
            </button>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4">
          <div className="flex gap-8">
            <button
              onClick={() => setActiveTab("explanation")}
              className={`flex items-center gap-2 py-4 px-2 border-b-2 transition-colors ${
                activeTab === "explanation"
                  ? "border-cyan-500 text-cyan-600 font-semibold"
                  : "border-transparent text-gray-600 hover:text-gray-800"
              }`}
            >
              <FileText className="w-5 h-5" />
              Project Explanation (For Beginners)
            </button>
            <button
              onClick={() => setActiveTab("readme")}
              className={`flex items-center gap-2 py-4 px-2 border-b-2 transition-colors ${
                activeTab === "readme"
                  ? "border-cyan-500 text-cyan-600 font-semibold"
                  : "border-transparent text-gray-600 hover:text-gray-800"
              }`}
            >
              <FileText className="w-5 h-5" />
              README (Technical Documentation)
            </button>
            <button
              onClick={() => setActiveTab("deployment")}
              className={`flex items-center gap-2 py-4 px-2 border-b-2 transition-colors ${
                activeTab === "deployment"
                  ? "border-cyan-500 text-cyan-600 font-semibold"
                  : "border-transparent text-gray-600 hover:text-gray-800"
              }`}
            >
              <Rocket className="w-5 h-5" />
              Deployment Guide
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-5xl mx-auto">
          <div className="prose prose-lg max-w-none">
            {activeTab === "explanation" && docs?.explanation && (
              <Streamdown>{docs.explanation}</Streamdown>
            )}
            {activeTab === "readme" && docs?.readme && (
              <Streamdown>{docs.readme}</Streamdown>
            )}
            {activeTab === "deployment" && docs?.deployment && (
              <Streamdown>{docs.deployment}</Streamdown>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white border-t mt-12">
        <div className="container mx-auto px-4 py-6 text-center text-gray-600">
          <p>© 2024 Paradise Made Easy. Developed by Bertin Tshisuaka</p>
          <p className="text-sm mt-1">Software Engineer & Full Stack Web Developer</p>
        </div>
      </footer>
    </div>
  );
}
