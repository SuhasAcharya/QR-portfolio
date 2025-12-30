"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { signOut } from "next-auth/react";
import Link from "next/link";

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [qrCodeUrl, setQrCodeUrl] = useState<string>("");
  const [qrUuid, setQrUuid] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  useEffect(() => {
    if (session) {
      fetchQRCode();
    }
  }, [session]);

  const fetchQRCode = async () => {
    try {
      const response = await fetch("/api/qr/generate");
      if (response.ok) {
        const data = await response.json();
        setQrCodeUrl(data.qrCode);
        setQrUuid(data.uuid);
      }
    } catch (error) {
      console.error("Error fetching QR code:", error);
    } finally {
      setLoading(false);
    }
  };

  const downloadQR = async () => {
    if (!qrCodeUrl) return;
    const link = document.createElement("a");
    link.href = qrCodeUrl;
    link.download = `qr-code-${qrUuid}.png`;
    link.click();
  };

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold">QR Dashboard</h1>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-700">{session.user?.email}</span>
              <Link
                href="/dashboard/editor"
                className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
              >
                Edit Page
              </Link>
              <button
                onClick={() => signOut({ callbackUrl: "/login" })}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-2xl font-bold mb-4">Your QR Code</h2>
          <p className="text-gray-600 mb-4">
            Share this QR code with others. When scanned, they'll be redirected to
            your custom page.
          </p>

          {qrCodeUrl && (
            <div className="flex flex-col items-center gap-4">
              <div className="border-4 border-gray-200 p-4 rounded-lg">
                <img src={qrCodeUrl} alt="QR Code" className="w-64 h-64" />
              </div>
              <div className="flex gap-4">
                <button
                  onClick={downloadQR}
                  className="px-6 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
                >
                  Download QR Code
                </button>
                <Link
                  href={`/qr/${qrUuid}`}
                  target="_blank"
                  className="px-6 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300"
                >
                  Preview Page
                </Link>
              </div>
              <div className="mt-4 p-4 bg-gray-100 rounded-md">
                <p className="text-sm text-gray-600">Your QR URL:</p>
                <p className="text-sm font-mono break-all">
                  {typeof window !== "undefined" ? window.location.origin : ""}/qr/{qrUuid}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

