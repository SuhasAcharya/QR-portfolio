"use client";

interface Component {
  id: string;
  type: string;
  props: Record<string, any>;
}

interface PageRendererProps {
  title: string;
  backgroundColor: string;
  components: Component[];
}

export function PageRenderer({
  title,
  backgroundColor,
  components,
}: PageRendererProps) {
  const renderComponent = (component: Component) => {
    switch (component.type) {
      case "text":
        return (
          <div
            key={component.id}
            className="text-center"
            style={{
              fontSize: component.props.fontSize || "24px",
              color: component.props.color || "#000000",
              fontWeight: component.props.bold ? "bold" : "normal",
              margin: component.props.margin || "10px",
            }}
          >
            {component.props.content || "Text"}
          </div>
        );
      case "image":
        return (
          <img
            key={component.id}
            src={component.props.src || ""}
            alt={component.props.alt || "Image"}
            style={{
              width: component.props.width || "100%",
              maxWidth: component.props.maxWidth || "500px",
              margin: component.props.margin || "10px",
              borderRadius: component.props.borderRadius || "0px",
            }}
          />
        );
      case "button":
        return (
          <button
            key={component.id}
            onClick={() => {
              if (component.props.link) {
                window.open(component.props.link, "_blank");
              }
            }}
            style={{
              padding: component.props.padding || "10px 20px",
              backgroundColor: component.props.backgroundColor || "#0070f3",
              color: component.props.color || "#ffffff",
              border: "none",
              borderRadius: component.props.borderRadius || "5px",
              cursor: "pointer",
              margin: component.props.margin || "10px",
              fontSize: component.props.fontSize || "16px",
            }}
          >
            {component.props.text || "Button"}
          </button>
        );
      case "divider":
        return (
          <hr
            key={component.id}
            style={{
              width: component.props.width || "100%",
              margin: component.props.margin || "20px 0",
              borderColor: component.props.color || "#e0e0e0",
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
        backgroundColor,
        padding: "20px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <h1 style={{ marginBottom: "30px", fontSize: "32px", fontWeight: "bold" }}>
        {title}
      </h1>
      {components.map((component) => renderComponent(component))}
    </div>
  );
}

