"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { useToast } from "@/hooks/useToast";
import { Toast } from "@/components/Toast";

interface PageConfig {
  title: string;
  backgroundColor: string;
  components: any[];
  updatedAt?: string;
}

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { toasts, showToast, removeToast } = useToast();
  const [qrCodeUrl, setQrCodeUrl] = useState<string>("");
  const [qrUuid, setQrUuid] = useState<string>("");
  const [qrUrl, setQrUrl] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [pageConfig, setPageConfig] = useState<PageConfig | null>(null);
  const [qrSize, setQrSize] = useState<"small" | "medium" | "large">("medium");

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  useEffect(() => {
    if (session) {
      fetchQRCode();
      fetchPageConfig();
    }
  }, [session]);

  const fetchQRCode = async () => {
    try {
      const response = await fetch("/api/qr/generate");
      if (response.ok) {
        const data = await response.json();
        setQrCodeUrl(data.qrCode);
        setQrUuid(data.uuid);
        setQrUrl(data.url);
      } else {
        showToast("Failed to load QR code", "error");
      }
    } catch (error) {
      console.error("Error fetching QR code:", error);
      showToast("Error loading QR code", "error");
    } finally {
      setLoading(false);
    }
  };

  const fetchPageConfig = async () => {
    try {
      const response = await fetch("/api/page-config");
      if (response.ok) {
        const data = await response.json();
        setPageConfig(data);
      }
    } catch (error) {
      console.error("Error fetching page config:", error);
    }
  };

  const downloadQR = async () => {
    if (!qrCodeUrl) return;
    try {
      const link = document.createElement("a");
      link.href = qrCodeUrl;
      link.download = `qr-code-${qrUuid}.png`;
      link.click();
      showToast("QR code saved to your device", "success");
    } catch (error) {
      showToast("Failed to download QR code", "error");
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast("Link copied to clipboard", "success");
    } catch (err) {
      showToast("Failed to copy link", "error");
    }
  };

  const getQRSizeClass = () => {
    switch (qrSize) {
      case "small": return "w-32 h-32";
      case "medium": return "w-48 h-48";
      case "large": return "w-64 h-64";
    }
  };

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F9FB]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!session) return null;

  return (
    <>
      {toasts.map((toast) => (
        <Toast key={toast.id} message={toast.message} type={toast.type} onClose={() => removeToast(toast.id)} />
      ))}

      <div className="min-h-screen bg-[#F8F9FB] font-sans selection:bg-indigo-100 selection:text-indigo-700" suppressHydrationWarning>
        {/* Modern Navbar */}
        <nav className="h-20 bg-white border-b border-gray-200 sticky top-0 z-40 px-6">
          <div className="max-w-7xl mx-auto h-full flex justify-between items-center">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-100 group-hover:scale-105 transition-transform">
                <span className="text-white font-bold text-lg">Q</span>
              </div>
              <span className="font-black tracking-tight text-gray-900 text-xl">PORTFOLIO</span>
            </Link>

            <div className="flex items-center gap-4">
              <div className="flex flex-col items-end mr-2 hidden sm:flex">
                <span className="text-sm font-bold text-gray-900">{session.user?.name || "Member"}</span>
                <span className="text-[11px] font-medium text-gray-400">{session.user?.email}</span>
              </div>
              <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center text-indigo-600 font-bold border border-gray-200">
                {session.user?.email?.charAt(0).toUpperCase()}
              </div>
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                title="Sign Out"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
              </button>
            </div>
          </div>
        </nav>

        <main className="max-w-7xl mx-auto px-6 py-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left Column: QR and Page Status */}
            <div className="lg:col-span-8 space-y-8">
              
              {/* Hero Banner */}
              <div className="bg-gray-900 rounded-[2rem] p-10 text-white relative overflow-hidden shadow-2xl">
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/20 blur-[100px] rounded-full" />
                <div className="relative z-10 max-w-md">
                  <h2 className="text-3xl font-black mb-4 leading-tight">Your digital identity is ready to share.</h2>
                  <p className="text-gray-400 font-medium mb-8 leading-relaxed">
                    Customize your landing page to share links, contact info, and portfolio with anyone who scans your code.
                  </p>
                  <Link
                    href="/dashboard/editor"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-white text-gray-900 rounded-xl font-bold hover:bg-gray-100 transition-all active:scale-95 shadow-xl shadow-black/20"
                  >
                    <span>✏️</span>
                    Customize Your Page
                  </Link>
                </div>
              </div>

              {/* QR Code Experience Card */}
              <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
                <div className="px-8 py-6 border-b border-gray-50 flex items-center justify-between">
                  <h3 className="font-black text-gray-900 tracking-tight">DYNAMIC QR ACCESS</h3>
                  <div className="flex gap-1 bg-gray-50 p-1 rounded-lg">
                    {["small", "medium", "large"].map((s) => (
                      <button
                        key={s}
                        onClick={() => setQrSize(s as any)}
                        className={`px-3 py-1 text-[10px] font-bold uppercase rounded-md transition-all ${
                          qrSize === s ? "bg-white text-indigo-600 shadow-sm" : "text-gray-400 hover:text-gray-600"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
                
                <div className="p-10 flex flex-col md:flex-row items-center justify-center md:justify-start gap-12">
                  <div className="relative group flex-shrink-0">
                    <div className="absolute -inset-4 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-[2rem] opacity-10 group-hover:opacity-20 transition-opacity blur-2xl" />
                    <div className="relative bg-white p-6 rounded-[2rem] shadow-xl border border-gray-50 flex items-center justify-center">
                      {qrCodeUrl ? (
                        <img 
                          src={qrCodeUrl} 
                          alt="QR Code" 
                          className={`${getQRSizeClass()} transition-all duration-300 block object-contain aspect-square`} 
                        />
                      ) : (
                        <div className="w-48 h-48 bg-gray-50 animate-pulse rounded-xl" />
                      )}
                    </div>
                  </div>

                  <div className="flex-1 space-y-6 w-full text-center md:text-left">
                    <div>
                      <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-2 block">Personal Page Link</label>
                      <div className="flex gap-2 p-1 bg-gray-50 border border-gray-200 rounded-xl">
                        <div className="flex-1 px-4 py-2 text-sm font-mono text-gray-600 overflow-hidden text-ellipsis whitespace-nowrap leading-6">
                          {qrUrl || "Loading link..."}
                        </div>
                        <button
                          onClick={() => copyToClipboard(qrUrl)}
                          className="px-4 py-2 bg-white text-gray-900 border border-gray-200 rounded-lg text-xs font-bold hover:bg-gray-50 transition-all shadow-sm active:scale-95"
                        >
                          Copy
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                      <button
                        onClick={downloadQR}
                        className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold text-sm hover:bg-indigo-700 transition-all active:scale-95 shadow-lg shadow-indigo-100 flex items-center gap-2"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                        Download PNG
                      </button>
                      
                      <Link
                        href={`/qr/${qrUuid}`}
                        target="_blank"
                        className="px-6 py-3 bg-gray-900 text-white rounded-xl font-bold text-sm hover:bg-gray-800 transition-all active:scale-95 flex items-center gap-2 shadow-lg shadow-gray-200"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                        Live Preview
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Analytics & Quick Stats */}
            <div className="lg:col-span-4 space-y-8">
              
              {/* Page Settings Summary */}
              <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-8">
                <h3 className="font-black text-gray-900 tracking-tight mb-6">PAGE OVERVIEW</h3>
                <div className="space-y-6">
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center text-lg">📝</div>
                      <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Title</p>
                        <p className="text-sm font-bold text-gray-900">{pageConfig?.title || "Default Title"}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center text-lg">🎨</div>
                      <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Appearance</p>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full border border-gray-300" style={{ backgroundColor: pageConfig?.backgroundColor }} />
                          <p className="text-sm font-bold text-gray-900">{pageConfig?.backgroundColor || "#FFFFFF"}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-purple-100 text-purple-600 rounded-xl flex items-center justify-center text-lg">🧩</div>
                      <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Components</p>
                        <p className="text-sm font-bold text-gray-900">{pageConfig?.components?.length || 0} Elements</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-8">
                  <Link
                    href="/dashboard/editor"
                    className="w-full py-4 bg-gray-50 text-gray-900 rounded-2xl font-bold text-sm border border-gray-200 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600 transition-all flex items-center justify-center gap-2 group"
                  >
                    Edit Layout 
                    <span className="group-hover:translate-x-1 transition-transform">→</span>
                  </Link>
                </div>
              </div>

              {/* Integration Tip */}
              <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-[2rem] p-8 text-white shadow-xl relative overflow-hidden">
                <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-white/10 blur-2xl rounded-full" />
                <h4 className="font-bold text-lg mb-2">Pro Tip 💡</h4>
                <p className="text-indigo-100 text-sm leading-relaxed font-medium">
                  Add a "Call to Action" button at the very top of your page to increase conversions by up to 40%.
                </p>
              </div>

            </div>
          </div>
        </main>
      </div>
    </>
  );
}
