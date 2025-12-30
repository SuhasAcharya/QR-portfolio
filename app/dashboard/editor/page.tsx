"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { PageBuilder } from "@/components/PageBuilder";

interface Component {
  id: string;
  type: string;
  props: Record<string, any>;
}

interface PageConfig {
  title: string;
  backgroundColor: string;
  components: Component[];
}

export default function EditorPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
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
      const response = await fetch("/api/page-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });

      if (response.ok) {
        alert("Page saved successfully!");
      } else {
        alert("Failed to save page");
      }
    } catch (error) {
      console.error("Error saving page config:", error);
      alert("Failed to save page");
    } finally {
      setSaving(false);
    }
  };

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  if (!session || !pageConfig) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <PageBuilder
        initialConfig={pageConfig}
        onSave={handleSave}
        saving={saving}
      />
    </div>
  );
}

