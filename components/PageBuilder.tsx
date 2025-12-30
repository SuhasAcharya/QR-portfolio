"use client";

import { useState, useCallback } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useRouter } from "next/navigation";
import Link from "next/link";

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

interface PageBuilderProps {
  initialConfig: PageConfig;
  onSave: (config: PageConfig) => Promise<void>;
  saving: boolean;
}

function SortableItem({
  component,
  onEdit,
  onDelete,
}: {
  component: Component;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: component.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const renderComponent = () => {
    switch (component.type) {
      case "text":
        return (
          <div className="p-4 border-2 border-dashed border-gray-300 rounded">
            <p style={{ fontSize: component.props.fontSize || "24px" }}>
              {component.props.content || "Text"}
            </p>
          </div>
        );
      case "image":
        return (
          <div className="p-4 border-2 border-dashed border-gray-300 rounded">
            <img
              src={component.props.src || "/placeholder.png"}
              alt={component.props.alt || "Image"}
              className="max-w-full h-auto"
            />
          </div>
        );
      case "button":
        return (
          <div className="p-4 border-2 border-dashed border-gray-300 rounded">
            <button className="px-4 py-2 bg-blue-500 text-white rounded">
              {component.props.text || "Button"}
            </button>
          </div>
        );
      case "divider":
        return (
          <div className="p-4 border-2 border-dashed border-gray-300 rounded">
            <hr />
          </div>
        );
      default:
        return <div>Unknown component</div>;
    }
  };

  return (
    <div ref={setNodeRef} style={style} className="mb-2">
      <div className="flex items-center gap-2 mb-1">
        <button
          {...attributes}
          {...listeners}
          className="px-2 py-1 bg-gray-200 rounded cursor-move text-sm"
        >
          ⋮⋮ Drag
        </button>
        <button
          onClick={() => onEdit(component.id)}
          className="px-2 py-1 bg-blue-500 text-white rounded text-sm"
        >
          Edit
        </button>
        <button
          onClick={() => onDelete(component.id)}
          className="px-2 py-1 bg-red-500 text-white rounded text-sm"
        >
          Delete
        </button>
      </div>
      {renderComponent()}
    </div>
  );
}

export function PageBuilder({
  initialConfig,
  onSave,
  saving,
}: PageBuilderProps) {
  const router = useRouter();
  const [config, setConfig] = useState<PageConfig>(initialConfig);
  const [editingComponent, setEditingComponent] = useState<Component | null>(
    null
  );
  const [showAddMenu, setShowAddMenu] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setConfig((prev) => {
        const oldIndex = prev.components.findIndex(
          (c) => c.id === active.id
        );
        const newIndex = prev.components.findIndex((c) => c.id === over.id);

        return {
          ...prev,
          components: arrayMove(prev.components, oldIndex, newIndex),
        };
      });
    }
  };

  const addComponent = (type: string) => {
    const newComponent: Component = {
      id: `comp-${Date.now()}`,
      type,
      props: getDefaultProps(type),
    };
    setConfig((prev) => ({
      ...prev,
      components: [...prev.components, newComponent],
    }));
    setShowAddMenu(false);
    setEditingComponent(newComponent);
  };

  const getDefaultProps = (type: string): Record<string, any> => {
    switch (type) {
      case "text":
        return { content: "New Text", fontSize: "24px", color: "#000000" };
      case "image":
        return { src: "", alt: "Image", width: "100%", maxWidth: "500px" };
      case "button":
        return {
          text: "Click Me",
          link: "",
          backgroundColor: "#0070f3",
          color: "#ffffff",
        };
      case "divider":
        return { color: "#e0e0e0", width: "100%" };
      default:
        return {};
    }
  };

  const updateComponent = (id: string, props: Record<string, any>) => {
    setConfig((prev) => ({
      ...prev,
      components: prev.components.map((c) =>
        c.id === id ? { ...c, props } : c
      ),
    }));
    setEditingComponent(null);
  };

  const deleteComponent = (id: string) => {
    setConfig((prev) => ({
      ...prev,
      components: prev.components.filter((c) => c.id !== id),
    }));
  };

  const handleSave = async () => {
    await onSave(config);
  };

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <div className="w-64 bg-white border-r border-gray-200 p-4 overflow-y-auto">
        <div className="mb-4">
          <Link
            href="/dashboard"
            className="text-blue-600 hover:text-blue-800"
          >
            ← Back to Dashboard
          </Link>
        </div>

        <h2 className="text-xl font-bold mb-4">Page Settings</h2>

        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">Page Title</label>
          <input
            type="text"
            value={config.title}
            onChange={(e) =>
              setConfig((prev) => ({ ...prev, title: e.target.value }))
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
          />
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">
            Background Color
          </label>
          <input
            type="color"
            value={config.backgroundColor}
            onChange={(e) =>
              setConfig((prev) => ({
                ...prev,
                backgroundColor: e.target.value,
              }))
            }
            className="w-full h-10 border border-gray-300 rounded-md"
          />
        </div>

        <div className="mb-4">
          <h3 className="text-lg font-semibold mb-2">Components</h3>
          <button
            onClick={() => setShowAddMenu(!showAddMenu)}
            className="w-full px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
          >
            + Add Component
          </button>

          {showAddMenu && (
            <div className="mt-2 space-y-2">
              <button
                onClick={() => addComponent("text")}
                className="w-full px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded text-left"
              >
                📝 Text
              </button>
              <button
                onClick={() => addComponent("image")}
                className="w-full px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded text-left"
              >
                🖼️ Image
              </button>
              <button
                onClick={() => addComponent("button")}
                className="w-full px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded text-left"
              >
                🔘 Button
              </button>
              <button
                onClick={() => addComponent("divider")}
                className="w-full px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded text-left"
              >
                ➖ Divider
              </button>
            </div>
          )}
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50"
        >
          {saving ? "Saving..." : "💾 Save Page"}
        </button>
      </div>

      {/* Main Editor */}
      <div className="flex-1 flex flex-col">
        <div className="bg-white border-b border-gray-200 p-4">
          <h1 className="text-2xl font-bold">Page Editor</h1>
        </div>

        <div className="flex-1 overflow-y-auto p-8">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <div
              className="mx-auto max-w-2xl bg-white rounded-lg shadow-lg p-8"
              style={{ backgroundColor: config.backgroundColor }}
            >
              <h1 className="text-3xl font-bold mb-8 text-center">
                {config.title}
              </h1>

              <SortableContext
                items={config.components.map((c) => c.id)}
                strategy={verticalListSortingStrategy}
              >
                {config.components.map((component) => (
                  <SortableItem
                    key={component.id}
                    component={component}
                    onEdit={setEditingComponent}
                    onDelete={deleteComponent}
                  />
                ))}
              </SortableContext>

              {config.components.length === 0 && (
                <div className="text-center text-gray-400 py-12">
                  No components yet. Add some from the sidebar!
                </div>
              )}
            </div>
          </DndContext>
        </div>
      </div>

      {/* Component Editor Modal */}
      {editingComponent && (
        <ComponentEditor
          component={editingComponent}
          onSave={(props) => updateComponent(editingComponent.id, props)}
          onClose={() => setEditingComponent(null)}
        />
      )}
    </div>
  );
}

function ComponentEditor({
  component,
  onSave,
  onClose,
}: {
  component: Component;
  onSave: (props: Record<string, any>) => void;
  onClose: () => void;
}) {
  const [props, setProps] = useState(component.props);

  const handleSave = () => {
    onSave(props);
  };

  const renderEditor = () => {
    switch (component.type) {
      case "text":
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Content</label>
              <textarea
                value={props.content || ""}
                onChange={(e) => setProps({ ...props, content: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                rows={3}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Font Size</label>
              <input
                type="text"
                value={props.fontSize || "24px"}
                onChange={(e) => setProps({ ...props, fontSize: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Color</label>
              <input
                type="color"
                value={props.color || "#000000"}
                onChange={(e) => setProps({ ...props, color: e.target.value })}
                className="w-full h-10 border border-gray-300 rounded-md"
              />
            </div>
            <div>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={props.bold || false}
                  onChange={(e) => setProps({ ...props, bold: e.target.checked })}
                  className="mr-2"
                />
                Bold
              </label>
            </div>
          </div>
        );
      case "image":
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Image URL</label>
              <input
                type="text"
                value={props.src || ""}
                onChange={(e) => setProps({ ...props, src: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                placeholder="https://example.com/image.jpg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Alt Text</label>
              <input
                type="text"
                value={props.alt || ""}
                onChange={(e) => setProps({ ...props, alt: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Max Width</label>
              <input
                type="text"
                value={props.maxWidth || "500px"}
                onChange={(e) => setProps({ ...props, maxWidth: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
          </div>
        );
      case "button":
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Button Text</label>
              <input
                type="text"
                value={props.text || ""}
                onChange={(e) => setProps({ ...props, text: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Link URL</label>
              <input
                type="text"
                value={props.link || ""}
                onChange={(e) => setProps({ ...props, link: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                placeholder="https://example.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Background Color
              </label>
              <input
                type="color"
                value={props.backgroundColor || "#0070f3"}
                onChange={(e) =>
                  setProps({ ...props, backgroundColor: e.target.value })
                }
                className="w-full h-10 border border-gray-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Text Color</label>
              <input
                type="color"
                value={props.color || "#ffffff"}
                onChange={(e) => setProps({ ...props, color: e.target.value })}
                className="w-full h-10 border border-gray-300 rounded-md"
              />
            </div>
          </div>
        );
      case "divider":
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Color</label>
              <input
                type="color"
                value={props.color || "#e0e0e0"}
                onChange={(e) => setProps({ ...props, color: e.target.value })}
                className="w-full h-10 border border-gray-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Width</label>
              <input
                type="text"
                value={props.width || "100%"}
                onChange={(e) => setProps({ ...props, width: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
          </div>
        );
      default:
        return <div>Unknown component type</div>;
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full">
        <h2 className="text-xl font-bold mb-4">
          Edit {component.type.charAt(0).toUpperCase() + component.type.slice(1)}
        </h2>
        {renderEditor()}
        <div className="mt-6 flex gap-4">
          <button
            onClick={handleSave}
            className="flex-1 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
          >
            Save
          </button>
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

