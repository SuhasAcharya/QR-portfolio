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
            <iframe
              width="100%"
              height="auto"
              style={{ aspectRatio: "16/9", borderRadius: "16px", boxShadow: "0 10px 30px rgba(0,0,0,0.2)" }}
              src={videoId ? `https://www.youtube.com/embed/${videoId}` : ""}
              title="Video"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        );
      case "faq":
        return (
          <div key={component.id} style={{ margin: "1.5rem 0", display: "flex", flexDirection: "column", gap: "10px" }}>
            {(component.props.items || []).map((item: any, i: number) => (
              <div 
                key={i} 
                style={{ 
                  backgroundColor: "rgba(255,255,255,0.05)", 
                  borderRadius: "16px", 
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
                    color: contrastColor,
                    fontWeight: "bold",
                    fontSize: "14px"
                  }}
                >
                  <span style={{ flex: 1 }}>{item.q}</span>
                  <span style={{ opacity: 0.5 }}>{openFaq === i ? "−" : "+"}</span>
                </button>
                {openFaq === i && (
                  <div style={{ padding: "0 20px 20px", fontSize: "13px", opacity: 0.7, color: contrastColor, lineHeight: "1.6" }}>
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
              const icons: Record<string, string> = {
                Instagram: "📸", Twitter: "🐦", LinkedIn: "💼", GitHub: "💻", YouTube: "📺", Website: "🌐"
              };
              return (
                <a 
                  key={i} 
                  href={l.url || "#"} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  style={{ 
                    width: "50px", 
                    height: "50px", 
                    backgroundColor: "rgba(255,255,255,0.1)", 
                    borderRadius: "16px", 
                    display: "flex", 
                    alignItems: "center", 
                    justifyContent: "center", 
                    fontSize: "24px",
                    textDecoration: "none",
                    border: "1px border-white/10"
                  }}
                >
                  {icons[l.platform] || "🔗"}
                </a>
              );
            })}
          </div>
        );
      case "contact":
        return (
          <div key={component.id} style={{ margin: "2rem 0", padding: "24px", backgroundColor: "#ffffff", borderRadius: "24px", boxShadow: "0 20px 50px rgba(0,0,0,0.1)" }}>
            <h3 style={{ color: "#1a1a1a", fontSize: "18px", fontWeight: "900", marginBottom: "16px" }}>Contact Me</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <input type="email" placeholder="Your Email" style={{ padding: "12px 16px", borderRadius: "12px", border: "1px solid #eee", backgroundColor: "#f9f9f9", fontSize: "14px" }} />
              <textarea placeholder="Your Message" rows={4} style={{ padding: "12px 16px", borderRadius: "12px", border: "1px solid #eee", backgroundColor: "#f9f9f9", fontSize: "14px" }} />
              <button style={{ padding: "14px", backgroundColor: "#4f46e5", color: "#ffffff", border: "none", borderRadius: "12px", fontWeight: "900", fontSize: "14px", textTransform: "uppercase", letterSpacing: "0.1em" }}>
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
               height="250"
               style={{ border: "0", borderRadius: "24px", boxShadow: "0 10px 30px rgba(0,0,0,0.1)" }}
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
