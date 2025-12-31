"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { PageBuilder } from "@/components/PageBuilder";
import { useToast } from "@/hooks/useToast";
import { Toast } from "@/components/Toast";

interface Component {
  id: string;
  type: string;
  props: Record<string, any>;
}

interface PageConfig {
  title: string;
  backgroundColor: string;
  secondaryColor?: string;
  backgroundType?: "solid" | "gradient";
  titleColor?: string;
  components: Component[];
  uuid?: string;
  qrUrl?: string;
}

export default function EditorPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { toasts, showToast, removeToast } = useToast();
  const [pageConfig, setPageConfig] = useState<PageConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  useEffect(() => {
    if (session) {
      fetchPageConfig();
    }
  }, [session]);

  const fetchPageConfig = async () => {
    try {
      const response = await fetch("/api/page-config");
      if (response.ok) {
        const data = await response.json();
        setPageConfig(data);
      } else {
        // Create default config if none exists
        setPageConfig({
          title: "My Page",
          backgroundColor: "#ffffff",
          components: [],
        });
      }
    } catch (error) {
      console.error("Error fetching page config:", error);
      setPageConfig({
        title: "My Page",
        backgroundColor: "#ffffff",
        components: [],
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (config: PageConfig) => {
    setSaving(true);
    try {
      // Only send the fields that should be saved, excluding database/internal fields
      const payload = {
        title: config.title,
        backgroundColor: config.backgroundColor,
        secondaryColor: config.secondaryColor,
        backgroundType: config.backgroundType || "solid",
        titleColor: config.titleColor,
        components: config.components,
      };

      const response = await fetch("/api/page-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        showToast("Page saved successfully!", "success");
      } else {
        const errorData = await response.json();
        console.error("Save error:", errorData);
        showToast("Failed to save page. Please try again.", "error");
      }
    } catch (error) {
      console.error("Error saving page config:", error);
      showToast("Failed to save page. Please try again.", "error");
    } finally {
      setSaving(false);
    }
  };

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" suppressHydrationWarning>
        <div className="text-xl" suppressHydrationWarning>Loading...</div>
      </div>
    );
  }

  if (!session || !pageConfig) {
    return null;
  }

  return (
    <>
      {/* Toast Notifications */}
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          message={toast.message}
          type={toast.type}
          onClose={() => removeToast(toast.id)}
        />
      ))}
      <div className="min-h-screen bg-gray-50" suppressHydrationWarning>
        <PageBuilder
          initialConfig={pageConfig}
          onSave={handleSave}
          saving={saving}
        />
      </div>
    </>
  );
}

