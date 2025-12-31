"use client";

import { useState } from "react";

interface Component {
  id: string;
  type: string;
  props: Record<string, any>;
}

interface PageRendererProps {
  title: string;
  backgroundColor: string;
  secondaryColor?: string;
  backgroundType?: "solid" | "gradient";
  titleColor?: string;
  components: Component[];
}

function getContrastColor(hexcolor: string) {
  if (!hexcolor || hexcolor.length < 7) return "#000000";
  const r = parseInt(hexcolor.slice(1, 3), 16);
  const g = parseInt(hexcolor.slice(3, 5), 16);
  const b = parseInt(hexcolor.slice(5, 7), 16);
  const yiq = (r * 299 + g * 587 + b * 114) / 1000;
  return yiq >= 128 ? "#000000" : "#ffffff";
}

function getSocialIcon(platform: string, size: number = 24) {
  const iconSize = size;
  switch (platform) {
    case "Instagram":
      return (
        <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
        </svg>
      );
    case "Twitter":
      return (
        <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="currentColor">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
        </svg>
      );
    case "LinkedIn":
      return (
        <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="currentColor">
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
        </svg>
      );
    case "GitHub":
      return (
        <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
        </svg>
      );
    case "YouTube":
      return (
        <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="currentColor">
          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
        </svg>
      );
    case "Website":
      return (
        <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10"/>
          <line x1="2" y1="12" x2="22" y2="12"/>
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
        </svg>
      );
    default:
      return (
        <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
          <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
        </svg>
      );
  }
}

export function PageRenderer({
  title,
  backgroundColor,
  secondaryColor,
  backgroundType,
  titleColor,
  components,
}: PageRendererProps) {
  const contrastColor = getContrastColor(backgroundColor);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const renderComponent = (component: Component) => {
    switch (component.type) {
      case "heading":
        return (
          <h2
            key={component.id}
            style={{
              fontSize: component.props.fontSize || "32px",
              color: component.props.color || contrastColor,
              fontWeight: "800",
              textAlign: component.props.align || "center",
              margin: "2rem 0 1rem",
              lineHeight: "1.2",
              letterSpacing: "-0.03em",
            }}
          >
            {component.props.content || "Heading"}
          </h2>
        );
      case "text":
        return (
          <p
            key={component.id}
            style={{
              fontSize: component.props.fontSize || "16px",
              color: component.props.color || contrastColor,
              textAlign: component.props.align || "left",
              lineHeight: "1.7",
              margin: "1rem 0",
              opacity: "0.85",
            }}
          >
            {component.props.content || "Text content"}
          </p>
        );
      case "image":
        return (
          <div key={component.id} style={{ margin: "1.5rem 0", textAlign: "center" }}>
            {component.props.src ? (
              <img
                src={component.props.src}
                alt="Uploaded content"
                style={{
                  maxWidth: "100%",
                  borderRadius: component.props.borderRadius || "12px",
                  boxShadow: "0 10px 40px rgba(0,0,0,0.15)",
                }}
                className="mx-auto"
              />
            ) : null}
          </div>
        );
      case "button":
        return (
          <div key={component.id} style={{ margin: "1.5rem 0" }}>
            <a
              href={component.props.link || "#"}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "block",
                padding: "16px 24px",
                backgroundColor: component.props.backgroundColor || "#4f46e5",
                color: component.props.color || "#ffffff",
                borderRadius: "9999px",
                textAlign: "center",
                fontSize: "16px",
                fontWeight: "800",
                textDecoration: "none",
                boxShadow: "0 8px 20px rgba(79, 70, 229, 0.3)",
                transition: "transform 0.2s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.02)")}
              onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
            >
              {component.props.text || "Visit Site"}
            </a>
          </div>
        );
      case "video":
        const videoId = (component.props.url || "").split("v=")[1]?.split("&")[0];
        return (
          <div key={component.id} style={{ margin: "1.5rem 0" }}>
            {videoId ? (
              <iframe
                width="100%"
                height="auto"
                style={{ aspectRatio: "16/9", borderRadius: component.props.borderRadius || "16px", boxShadow: "0 10px 30px rgba(0,0,0,0.2)" }}
                src={`https://www.youtube.com/embed/${videoId}`}
                title="Video"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : null}
          </div>
        );
      case "faq":
        return (
          <div key={component.id} style={{ margin: "1.5rem 0", display: "flex", flexDirection: "column", gap: "10px" }}>
            {(component.props.items || []).map((item: any, i: number) => (
              <div 
                key={i} 
                style={{ 
                  backgroundColor: component.props.backgroundColor || "rgba(255,255,255,0.05)", 
                  borderRadius: component.props.borderRadius || "16px", 
                  border: "1px border-white/10",
                  overflow: "hidden" 
                }}
              >
                <button 
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  style={{ 
                    width: "100%", 
                    padding: "16px 20px", 
                    display: "flex", 
                    justifyContent: "between", 
                    alignItems: "center",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    textAlign: "left",
                    color: component.props.color || contrastColor,
                    fontWeight: "bold",
                    fontSize: "14px"
                  }}
                >
                  <span style={{ flex: 1 }}>{item.q}</span>
                  <span style={{ opacity: 0.5 }}>{openFaq === i ? "−" : "+"}</span>
                </button>
                {openFaq === i && (
                  <div style={{ padding: "0 20px 20px", fontSize: "13px", opacity: 0.7, color: component.props.color || contrastColor, lineHeight: "1.6" }}>
                    {item.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        );
      case "social":
        return (
          <div key={component.id} style={{ display: "flex", justifyContent: "center", gap: "15px", margin: "1.5rem 0" }}>
            {(component.props.links || []).map((l: any, i: number) => {
              const iconSize = component.props.iconSize || "50";
              const svgSize = Math.max(20, parseInt(iconSize) * 0.5);
              return (
                <a 
                  key={i} 
                  href={l.url || "#"} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  style={{ 
                    width: `${iconSize}px`, 
                    height: `${iconSize}px`, 
                    backgroundColor: component.props.backgroundColor || "rgba(255,255,255,0.1)", 
                    borderRadius: component.props.borderRadius || "16px", 
                    display: "flex", 
                    alignItems: "center", 
                    justifyContent: "center", 
                    color: contrastColor,
                    textDecoration: "none",
                    border: "1px border-white/10"
                  }}
                >
                  {getSocialIcon(l.platform, svgSize)}
                </a>
              );
            })}
          </div>
        );
      case "contact":
        return (
          <div key={component.id} style={{ margin: "2rem 0", padding: "24px", backgroundColor: component.props.backgroundColor || "#ffffff", borderRadius: component.props.borderRadius || "24px", boxShadow: "0 20px 50px rgba(0,0,0,0.1)" }}>
            <h3 style={{ color: "#1a1a1a", fontSize: "18px", fontWeight: "900", marginBottom: "16px" }}>Contact Me</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <input type="email" placeholder="Your Email" style={{ padding: "12px 16px", borderRadius: "12px", border: "1px solid #eee", backgroundColor: "#f9f9f9", fontSize: "14px" }} />
              <textarea placeholder="Your Message" rows={4} style={{ padding: "12px 16px", borderRadius: "12px", border: "1px solid #eee", backgroundColor: "#f9f9f9", fontSize: "14px" }} />
              <button style={{ padding: "14px", backgroundColor: component.props.buttonColor || "#4f46e5", color: "#ffffff", border: "none", borderRadius: "12px", fontWeight: "900", fontSize: "14px", textTransform: "uppercase", letterSpacing: "0.1em" }}>
                {component.props.buttonText || "Send Message"}
              </button>
            </div>
          </div>
        );
      case "map":
        return (
          <div key={component.id} style={{ margin: "1.5rem 0" }}>
             <iframe
               width="100%"
               height={component.props.height || "250"}
               style={{ border: "0", borderRadius: component.props.borderRadius || "24px", boxShadow: "0 10px 30px rgba(0,0,0,0.1)" }}
               src={`https://www.google.com/maps/embed/v1/place?key=YOUR_GOOGLE_MAPS_API_KEY&q=${encodeURIComponent(component.props.address || "New York, NY")}`}
               allowFullScreen
             />
             <div style={{ marginTop: "10px", textAlign: "center", fontSize: "12px", opacity: 0.5, color: contrastColor }}>
                {component.props.address}
             </div>
          </div>
        );
      case "divider":
        return (
          <hr
            key={component.id}
            style={{
              margin: "2.5rem 0",
              borderColor: component.props.color || contrastColor,
              borderTopWidth: component.props.thickness || "1px",
              borderStyle: "solid",
              opacity: 0.2
            }}
          />
        );
      case "spacer":
        return (
          <div
            key={component.id}
            style={{
              height: component.props.height || "24px",
              width: "100%",
              backgroundColor: component.props.showColor ? component.props.color : "transparent",
              borderRadius: "12px"
            }}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: (backgroundType || "solid") === "gradient" 
          ? `linear-gradient(to bottom, ${backgroundColor}, ${secondaryColor || '#ffffff'})` 
          : backgroundColor,
        padding: "60px 24px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <div style={{ width: "100%", maxWidth: "480px" }}>
        {components.map((component) => renderComponent(component))}
      </div>
    </div>
  );
}
