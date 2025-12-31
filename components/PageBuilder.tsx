"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragStartEvent,
  DragOverlay,
  defaultDropAnimationSideEffects,
  DragOverEvent,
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
  secondaryColor?: string;
  backgroundType?: "solid" | "gradient";
  titleColor?: string;
  components: Component[];
  uuid?: string;
  qrUrl?: string;
}

interface PageBuilderProps {
  initialConfig: PageConfig;
  onSave: (config: PageConfig) => Promise<void>;
  saving: boolean;
}

const SOLID_THEMES = [
  { name: "Default", color: "#F8F9FB", text: "#000000" },
  { name: "Midnight", color: "#0F172A", text: "#FFFFFF" },
  { name: "Sunset", color: "#FEF2F2", text: "#991B1B" },
  { name: "Ocean", color: "#F0F9FF", text: "#075985" },
  { name: "Forest", color: "#F0FDF4", text: "#166534" },
  { name: "Luxury", color: "#1A1A1A", text: "#D4AF37" },
  { name: "Cream", color: "#FFFBF0", text: "#000000" },
  { name: "Lavender", color: "#F5F3FF", text: "#5B21B6" },
  { name: "Mint", color: "#F0FDFA", text: "#0F766E" },
  { name: "Rose", color: "#FFF1F2", text: "#9F1239" },
  { name: "Amber", color: "#FFFBEB", text: "#92400E" },
  { name: "Slate", color: "#F1F5F9", text: "#0F172A" },
  { name: "Charcoal", color: "#1E293B", text: "#FFFFFF" },
  { name: "Emerald", color: "#ECFDF5", text: "#065F46" },
  { name: "Violet", color: "#7C3AED", text: "#FFFFFF" },
  { name: "Coral", color: "#FFF7ED", text: "#9A3412" },
];

const GRADIENT_THEMES = [
  { name: "Sunset", primary: "#FF6B6B", secondary: "#FFE66D", text: "#000000" },
  { name: "Ocean", primary: "#667EEA", secondary: "#764BA2", text: "#FFFFFF" },
  { name: "Forest", primary: "#11998E", secondary: "#38EF7D", text: "#000000" },
  { name: "Lavender Dream", primary: "#A8EDEA", secondary: "#FED6E3", text: "#000000" },
  { name: "Peach", primary: "#FF9A9E", secondary: "#FECFEF", text: "#000000" },
  { name: "Blue", primary: "#4FACFE", secondary: "#00F2FE", text: "#000000" },
  { name: "Pink", primary: "#FA709A", secondary: "#FEE140", text: "#000000" },
  { name: "Green", primary: "#30E8BF", secondary: "#FF8235", text: "#000000" },
  { name: "Violet", primary: "#A8C0FF", secondary: "#3F5EFB", text: "#FFFFFF" },
  { name: "Coral", primary: "#FF6B95", secondary: "#FFC796", text: "#000000" },
  { name: "Midnight", primary: "#0F2027", secondary: "#203A43", text: "#FFFFFF" },
  { name: "Aurora", primary: "#00C9FF", secondary: "#92FE9D", text: "#000000" },
  { name: "Fire", primary: "#F09819", secondary: "#EDDE5D", text: "#000000" },
  { name: "Cosmic", primary: "#8360C3", secondary: "#2EBF91", text: "#FFFFFF" },
  { name: "Mint Fresh", primary: "#A8E6CF", secondary: "#D4F1C5", text: "#000000" },
  { name: "Purple Haze", primary: "#8B5CF6", secondary: "#EC4899", text: "#FFFFFF" },
  { name: "Golden Hour", primary: "#F59E0B", secondary: "#EF4444", text: "#FFFFFF" },
  { name: "Sky", primary: "#3B82F6", secondary: "#8B5CF6", text: "#FFFFFF" },
];

const COMPONENT_TYPES = [
  { type: "heading", label: "Heading", icon: "H", color: "text-blue-600", bg: "bg-blue-50" },
  { type: "text", label: "Text Block", icon: "T", color: "text-emerald-600", bg: "bg-emerald-50" },
  { type: "image", label: "Image", icon: "🖼️", color: "text-purple-600", bg: "bg-purple-50" },
  { type: "button", label: "Button", icon: "🔘", color: "text-indigo-600", bg: "bg-indigo-50" },
  { type: "video", label: "Video", icon: "📹", color: "text-red-600", bg: "bg-red-50" },
  { type: "faq", label: "Accordion", icon: "📑", color: "text-orange-600", bg: "bg-orange-50" },
  { type: "contact", label: "Form", icon: "✉️", color: "text-cyan-600", bg: "bg-cyan-50" },
  { type: "map", label: "Map", icon: "📍", color: "text-rose-600", bg: "bg-rose-50" },
  { type: "divider", label: "Divider", icon: "—", color: "text-gray-600", bg: "bg-gray-50" },
  { type: "social", label: "Social", icon: "🔗", color: "text-pink-600", bg: "bg-pink-50" },
  { type: "spacer", label: "Spacer", icon: "⬜", color: "text-yellow-600", bg: "bg-yellow-50" },
];

const TEMPLATES = [
  {
    name: "Business Card",
    description: "Professional contact page",
    icon: "💼",
    backgroundColor: "#0F172A",
    backgroundType: "solid" as const,
    components: [
      { id: "tpl-1", type: "heading", props: { content: "John Doe", fontSize: "36px", align: "center" } },
      { id: "tpl-2", type: "text", props: { content: "Creative Director", fontSize: "18px", align: "center" } },
      { id: "tpl-3", type: "spacer", props: { height: "24px" } },
      { id: "tpl-4", type: "divider", props: { thickness: "1px", color: "#ffffff" } },
      { id: "tpl-5", type: "text", props: { content: "john@example.com", fontSize: "16px", align: "center" } },
      { id: "tpl-6", type: "text", props: { content: "+1 (555) 123-4567", fontSize: "16px", align: "center" } },
      { id: "tpl-7", type: "spacer", props: { height: "24px" } },
      { id: "tpl-8", type: "social", props: { links: [{ platform: "LinkedIn", url: "" }, { platform: "Twitter", url: "" }, { platform: "Instagram", url: "" }] } },
    ],
  },
  {
    name: "Portfolio",
    description: "Showcase your work",
    icon: "🎨",
    backgroundColor: "#F8F9FB",
    backgroundType: "solid" as const,
    components: [
      { id: "tpl-9", type: "heading", props: { content: "My Portfolio", fontSize: "42px", align: "center" } },
      { id: "tpl-10", type: "text", props: { content: "Creative Designer & Developer", fontSize: "18px", align: "center" } },
      { id: "tpl-11", type: "spacer", props: { height: "32px" } },
      { id: "tpl-12", type: "button", props: { text: "View My Work", backgroundColor: "#4f46e5", link: "" } },
      { id: "tpl-13", type: "spacer", props: { height: "32px" } },
      { id: "tpl-14", type: "divider", props: { thickness: "2px" } },
      { id: "tpl-15", type: "heading", props: { content: "About Me", fontSize: "32px", align: "center" } },
      { id: "tpl-16", type: "text", props: { content: "I create beautiful digital experiences that users love.", fontSize: "16px", align: "center" } },
      { id: "tpl-17", type: "spacer", props: { height: "24px" } },
      { id: "tpl-18", type: "social", props: { links: [{ platform: "GitHub", url: "" }, { platform: "LinkedIn", url: "" }, { platform: "Website", url: "" }] } },
    ],
  },
  {
    name: "Contact Page",
    description: "Get in touch form",
    icon: "📞",
    backgroundColor: "#F0F9FF",
    backgroundType: "solid" as const,
    components: [
      { id: "tpl-19", type: "heading", props: { content: "Let's Connect", fontSize: "36px", align: "center" } },
      { id: "tpl-20", type: "text", props: { content: "Have a project in mind? I'd love to hear from you.", fontSize: "16px", align: "center" } },
      { id: "tpl-21", type: "spacer", props: { height: "32px" } },
      { id: "tpl-22", type: "contact", props: { email: "", buttonText: "Send Message" } },
      { id: "tpl-23", type: "spacer", props: { height: "32px" } },
      { id: "tpl-24", type: "map", props: { address: "New York, NY" } },
    ],
  },
  {
    name: "FAQ Page",
    description: "Answer common questions",
    icon: "❓",
    backgroundColor: "#FFFFFF",
    backgroundType: "solid" as const,
    components: [
      { id: "tpl-25", type: "heading", props: { content: "Frequently Asked Questions", fontSize: "36px", align: "center" } },
      { id: "tpl-26", type: "spacer", props: { height: "24px" } },
      { id: "tpl-27", type: "faq", props: { items: [{ q: "What services do you offer?", a: "We offer web design, development, and digital marketing services." }, { q: "How long does a project take?", a: "Most projects are completed within 2-4 weeks depending on complexity." }, { q: "Do you offer support after launch?", a: "Yes, we provide 30 days of free support after project completion." }] } },
    ],
  },
  {
    name: "Product Showcase",
    description: "Highlight your product",
    icon: "🚀",
    backgroundColor: "#1A1A1A",
    backgroundType: "solid" as const,
    components: [
      { id: "tpl-28", type: "heading", props: { content: "Amazing Product", fontSize: "42px", align: "center" } },
      { id: "tpl-29", type: "text", props: { content: "The future of innovation is here.", fontSize: "18px", align: "center" } },
      { id: "tpl-30", type: "spacer", props: { height: "32px" } },
      { id: "tpl-31", type: "button", props: { text: "Learn More", backgroundColor: "#4f46e5", link: "" } },
      { id: "tpl-32", type: "spacer", props: { height: "32px" } },
      { id: "tpl-33", type: "video", props: { url: "" } },
      { id: "tpl-34", type: "spacer", props: { height: "24px" } },
      { id: "tpl-35", type: "text", props: { content: "Key Features", fontSize: "24px", align: "center" } },
      { id: "tpl-36", type: "text", props: { content: "• Fast & Reliable\n• Easy to Use\n• Modern Design", fontSize: "16px", align: "left" } },
    ],
  },
  {
    name: "Minimalist",
    description: "Clean and simple",
    icon: "✨",
    backgroundColor: "#FFFFFF",
    backgroundType: "gradient" as const,
    secondaryColor: "#F8F9FB",
    components: [
      { id: "tpl-37", type: "spacer", props: { height: "40px" } },
      { id: "tpl-38", type: "heading", props: { content: "Simple & Elegant", fontSize: "36px", align: "center" } },
      { id: "tpl-39", type: "spacer", props: { height: "16px" } },
      { id: "tpl-40", type: "divider", props: { thickness: "1px" } },
      { id: "tpl-41", type: "spacer", props: { height: "40px" } },
      { id: "tpl-42", type: "text", props: { content: "Less is more.", fontSize: "18px", align: "center" } },
    ],
  },
];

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

function SortableItem({
  component,
  onEdit,
  onDelete,
  isDragging,
  contrastColor,
}: {
  component: Component;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  isDragging: boolean;
  contrastColor: string;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging: isSortableDragging } =
    useSortable({ id: component.id });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
    opacity: isSortableDragging ? 0.3 : 1,
  };

  const renderComponent = () => {
    switch (component.type) {
      case "heading":
        return (
          <h2 style={{ fontSize: component.props.fontSize || "28px", color: component.props.color || contrastColor, fontWeight: "800", textAlign: component.props.align || "center" }}>
            {component.props.content}
          </h2>
        );
      case "text":
        return (
          <p style={{ fontSize: component.props.fontSize || "16px", color: component.props.color || contrastColor, textAlign: component.props.align || "left", lineHeight: "1.6" }}>
            {component.props.content}
          </p>
        );
      case "image":
        return (
          <div className="w-full">
            {component.props.src ? (
              <img src={component.props.src} className="w-full shadow-lg" style={{ borderRadius: component.props.borderRadius || "12px" }} />
            ) : (
              <div className="w-full h-32 bg-gray-100 rounded-xl flex items-center justify-center text-gray-400 border-2 border-dashed">No Image</div>
            )}
          </div>
        );
      case "button":
        return (
          <div className="w-full py-2">
            <button className="w-full py-3 font-bold transition-transform active:scale-95 shadow-md" style={{ backgroundColor: component.props.backgroundColor || "#4f46e5", color: component.props.color || "#ffffff", borderRadius: "9999px" }}>
              {component.props.text}
            </button>
          </div>
        );
      case "video":
        return (
          <div className="w-full aspect-video bg-black overflow-hidden flex items-center justify-center relative shadow-lg" style={{ borderRadius: component.props.borderRadius || "12px" }}>
             <div className="absolute inset-0 bg-cover bg-center opacity-40" style={{ backgroundImage: `url('https://img.youtube.com/vi/${(component.props.url || '').split('v=')[1]?.split('&')[0] || 'dQw4w9WgXcQ'}/0.jpg')` }} />
             <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center relative z-10 border border-white/30">
               <div className="w-0 h-0 border-t-[8px] border-t-transparent border-l-[14px] border-l-white border-b-[8px] border-b-transparent ml-1" />
             </div>
          </div>
        );
      case "faq":
        return (
          <div className="space-y-2">
            {(component.props.items || []).map((item: any, i: number) => (
              <div key={i} className="p-4 backdrop-blur-sm border border-white/10 flex justify-between items-start gap-4" style={{ 
                backgroundColor: component.props.backgroundColor || "rgba(255,255,255,0.1)", 
                borderRadius: component.props.borderRadius || "12px",
                color: component.props.color || contrastColor 
              }}>
                 <div className="flex-1">
                    <p className="font-bold text-xs mb-1 uppercase tracking-wider opacity-80">Q: {item.q}</p>
                    <p className="text-[11px] opacity-60 line-clamp-2 leading-relaxed">{item.a}</p>
                 </div>
                 <span className="text-lg leading-none mt-1">+</span>
              </div>
            ))}
          </div>
        );
      case "contact":
        return (
          <div className="p-6 shadow-xl space-y-4 border border-gray-100" style={{ 
            backgroundColor: component.props.backgroundColor || "#ffffff", 
            borderRadius: component.props.borderRadius || "16px" 
          }}>
             <div className="space-y-1.5">
               <div className="h-3 w-12 bg-gray-100 rounded-full" />
               <div className="h-10 bg-gray-50 rounded-xl border border-gray-100" />
             </div>
             <div className="space-y-1.5">
               <div className="h-3 w-16 bg-gray-100 rounded-full" />
               <div className="h-20 bg-gray-50 rounded-xl border border-gray-100" />
             </div>
             <button className="w-full py-3 text-white rounded-xl text-xs font-black uppercase tracking-widest shadow-lg shadow-indigo-100" style={{ 
               backgroundColor: component.props.buttonColor || "#4f46e5" 
             }}>
                {component.props.buttonText || "Send Message"}
             </button>
          </div>
        );
      case "map":
        const mapHeight = component.props.height || "250";
        return (
          <div className="w-full bg-gray-100 overflow-hidden relative border-4 border-white shadow-lg" style={{ 
            height: `${mapHeight}px`,
            borderRadius: component.props.borderRadius || "16px" 
          }}>
             <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&q=80&w=800')` }} />
             <div className="absolute inset-0 bg-black/5" />
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                <div className="w-10 h-10 bg-red-500 rounded-full flex items-center justify-center shadow-2xl animate-bounce">
                  <div className="w-4 h-4 bg-white rounded-full" />
                </div>
             </div>
             <div className="absolute bottom-3 left-3 right-3 bg-white/90 backdrop-blur-md p-3 rounded-xl shadow-sm border border-white">
                <p className="text-[10px] font-black uppercase text-gray-400 mb-0.5">Location</p>
                <p className="text-xs font-bold text-gray-900 truncate">{component.props.address || "New York, NY"}</p>
             </div>
          </div>
        );
      case "social":
        return (
          <div className="flex flex-wrap justify-center gap-4 py-2">
            {(component.props.links || []).map((l: any, i: number) => {
              const iconSize = component.props.iconSize || "50";
              const svgSize = Math.max(20, parseInt(iconSize) * 0.5);
              return (
                <div key={i} className="backdrop-blur-sm flex items-center justify-center shadow-sm border border-white/20 transition-transform active:scale-90" style={{ 
                  width: `${iconSize}px`, 
                  height: `${iconSize}px`,
                  backgroundColor: component.props.backgroundColor || "rgba(255,255,255,0.2)", 
                  borderRadius: component.props.borderRadius || "16px",
                  color: contrastColor 
                }}>
                  {getSocialIcon(l.platform, svgSize)}
                </div>
              );
            })}
          </div>
        );
      case "divider":
        return <hr className="my-6 opacity-40 rounded-full" style={{ borderColor: component.props.color || contrastColor, borderTopWidth: component.props.thickness || "1px" }} />;
      case "spacer":
        return <div style={{ height: component.props.height || "20px", backgroundColor: component.props.showColor ? component.props.color : 'transparent' }} />;
      default: return null;
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group relative mb-4 p-3 rounded-2xl transition-all ${isDragging ? "z-50 shadow-2xl scale-105 ring-2 ring-indigo-500 bg-white/10" : "hover:bg-black/5"}`}
    >
      <div className="absolute -top-1 -right-1 flex gap-1 opacity-0 group-hover:opacity-100 transition-all z-30 scale-90 group-hover:scale-100">
        <div className="flex bg-white shadow-xl rounded-xl border border-gray-100 p-1">
          <button {...attributes} {...listeners} className="p-1.5 text-gray-400 hover:text-indigo-600 cursor-grab active:cursor-grabbing">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><circle cx="9" cy="12" r="1"/><circle cx="9" cy="5" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="19" r="1"/></svg>
          </button>
          <div className="w-px h-4 bg-gray-100 self-center mx-1" />
          <button onClick={() => onEdit(component.id)} className="p-1.5 text-gray-400 hover:text-blue-600">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          <button onClick={() => onDelete(component.id)} className="p-1.5 text-gray-400 hover:text-red-600">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        </div>
      </div>

      <div className="pointer-events-none">{renderComponent()}</div>
    </div>
  );
}

export function PageBuilder({ initialConfig, onSave, saving }: PageBuilderProps) {
  const [config, setConfig] = useState<PageConfig>(() => ({
    ...initialConfig,
    backgroundType: initialConfig.backgroundType || "solid",
    secondaryColor: initialConfig.secondaryColor || "#ffffff",
  }));
  const [editingComponent, setEditingComponent] = useState<Component | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const historyRef = useRef<PageConfig[]>([initialConfig]);
  const historyIndexRef = useRef(0);
  const autoSaveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const contrastColor = getContrastColor(config.backgroundColor);

  useEffect(() => {
    if (hasUnsavedChanges) {
      if (autoSaveTimeoutRef.current) clearTimeout(autoSaveTimeoutRef.current);
      autoSaveTimeoutRef.current = setTimeout(() => {
        onSave(config);
        setHasUnsavedChanges(false);
      }, 3000);
    }
    return () => { if (autoSaveTimeoutRef.current) clearTimeout(autoSaveTimeoutRef.current); };
  }, [config, hasUnsavedChanges, onSave]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragStart = (event: DragStartEvent) => setActiveId(event.active.id as string);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    if (over && active.id !== over.id) {
      setConfig((prev) => {
        const oldIndex = prev.components.findIndex((c) => c.id === active.id);
        const newIndex = prev.components.findIndex((c) => c.id === over.id);
        const newConfig = { ...prev, components: arrayMove(prev.components, oldIndex, newIndex) };
        setHasUnsavedChanges(true);
        addToHistory(newConfig);
        return newConfig;
      });
    }
  };

  const addToHistory = (newConfig: PageConfig) => {
    historyRef.current = historyRef.current.slice(0, historyIndexRef.current + 1);
    historyRef.current.push(JSON.parse(JSON.stringify(newConfig)));
    historyIndexRef.current = historyRef.current.length - 1;
  };

  const undo = () => {
    if (historyIndexRef.current > 0) {
      historyIndexRef.current--;
      setConfig(JSON.parse(JSON.stringify(historyRef.current[historyIndexRef.current])));
      setHasUnsavedChanges(true);
    }
  };

  const redo = () => {
    if (historyIndexRef.current < historyRef.current.length - 1) {
      historyIndexRef.current++;
      setConfig(JSON.parse(JSON.stringify(historyRef.current[historyIndexRef.current])));
      setHasUnsavedChanges(true);
    }
  };

  const addComponent = (type: string) => {
    const newComponent: Component = {
      id: `comp-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      type,
      props: getDefaultProps(type),
    };
    const newConfig = { ...config, components: [...config.components, newComponent] };
    setConfig(newConfig);
    setHasUnsavedChanges(true);
    addToHistory(newConfig);
    setEditingComponent(newComponent);
  };

  const updateComponent = (id: string, newProps: Record<string, any>) => {
    const newComponents = config.components.map((c) =>
      c.id === id ? { ...c, props: newProps } : c
    );
    const newConfig = { ...config, components: newComponents };
    setConfig(newConfig);
    setHasUnsavedChanges(true);
    addToHistory(newConfig);
    setEditingComponent(null);
  };

  const deleteComponent = (id: string) => {
    const newComponents = config.components.filter((c) => c.id !== id);
    const newConfig = { ...config, components: newComponents };
    setConfig(newConfig);
    setHasUnsavedChanges(true);
    addToHistory(newConfig);
  };

  const handleEditComponent = (id: string) => {
    const component = config.components.find((c) => c.id === id);
    if (component) {
      setEditingComponent(component);
    }
  };

  const resetAllComponents = () => {
    if (config.components.length === 0) return;
    
    if (window.confirm("Are you sure you want to remove all components? This action cannot be undone.")) {
      const newConfig = { ...config, components: [] };
      setConfig(newConfig);
      setHasUnsavedChanges(true);
      addToHistory(newConfig);
    }
  };

  const applyTemplate = (template: typeof TEMPLATES[0]) => {
    if (config.components.length > 0 && !window.confirm("This will replace all current components. Continue?")) {
      return;
    }

    const newComponents = template.components.map((comp, idx) => ({
      id: `comp-${Date.now()}-${idx}-${Math.random().toString(36).substr(2, 5)}`,
      type: comp.type,
      props: comp.props,
    }));

    const newConfig = {
      ...config,
      backgroundColor: template.backgroundColor,
      backgroundType: template.backgroundType,
      secondaryColor: template.secondaryColor || config.secondaryColor,
      components: newComponents,
    };

    setConfig(newConfig);
    setHasUnsavedChanges(true);
    addToHistory(newConfig);
  };

  const getDefaultProps = (type: string): Record<string, any> => {
    switch (type) {
      case "heading": return { content: "Headline", fontSize: "32px", align: "center" };
      case "text": return { content: "Describe yourself here...", fontSize: "16px", align: "center" };
      case "button": return { text: "Visit Site", backgroundColor: "#4f46e5", color: "#ffffff" };
      case "image": return { src: "", borderRadius: "12px" };
      case "video": return { url: "" };
      case "faq": return { items: [{ q: "Question?", a: "Answer" }] };
      case "spacer": return { height: "24px", showColor: false, color: "#e5e7eb" };
      case "social": return { links: [{ platform: "Instagram", url: "" }] };
      default: return {};
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#F0F2F5] overflow-hidden font-sans selection:bg-indigo-100 selection:text-indigo-700" suppressHydrationWarning>
      <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 z-30 shrink-0">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="p-2 hover:bg-gray-100 rounded-xl transition-all">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
          </Link>
          <div className="h-6 w-px bg-gray-200" />
          <h1 className="font-black text-gray-900 tracking-tight flex items-center gap-2 uppercase text-sm">
            Editor <span className="font-medium text-gray-400">/ {config.title}</span>
          </h1>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex bg-gray-100 p-1 rounded-xl">
            <button onClick={undo} disabled={historyIndexRef.current === 0} className="p-1.5 hover:bg-white rounded-lg transition-all disabled:opacity-20">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 6.7 6.7 0 0 0-7 5.5"/></svg>
            </button>
            <button onClick={redo} disabled={historyIndexRef.current === historyRef.current.length - 1} className="p-1.5 hover:bg-white rounded-lg transition-all disabled:opacity-20">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 7v6h-6"/><path d="M3 17a9 9 0 0 1 9-9 6.7 6.7 0 0 1 7 5.5"/></svg>
            </button>
          </div>

          <button 
            onClick={resetAllComponents}
            disabled={config.components.length === 0}
            className="px-4 py-2 text-xs font-bold text-red-600 bg-red-50 rounded-xl hover:bg-red-100 transition-all disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-2"
            title="Clear all components"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="3 6 5 6 21 6"/>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
            </svg>
            Reset
          </button>

          <div className="flex items-center gap-2">
            {hasUnsavedChanges ? (
              <span className="text-[10px] font-bold text-orange-500 uppercase tracking-widest mr-2 animate-pulse">Drafting...</span>
            ) : (
              <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest mr-2">Live Sync ✓</span>
            )}
            <Link href={`/qr/${config.uuid}`} target="_blank" className="px-4 py-2 text-xs font-bold text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200 transition-all">PREVIEW</Link>
            <button onClick={() => onSave(config)} disabled={saving} className="px-5 py-2 text-xs font-black text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all disabled:opacity-50 uppercase tracking-wider">
              {saving ? "Publishing..." : "Publish"}
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-80 bg-white border-r border-gray-200 flex flex-col shrink-0 shadow-sm z-20">
          <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
          <section>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-4 block">Quick Templates</label>
              <div className="space-y-2 max-h-64 overflow-y-auto custom-scrollbar pr-1">
                {TEMPLATES.map((template) => (
                  <button
                    key={template.name}
                    onClick={() => applyTemplate(template)}
                    className="w-full p-3 rounded-xl border border-gray-200 bg-white hover:border-indigo-300 hover:shadow-lg transition-all text-left group"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center text-xl flex-shrink-0 group-hover:scale-110 transition-transform">
                        {template.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-black text-gray-900 mb-0.5">{template.name}</h4>
                        <p className="text-[10px] text-gray-500 leading-tight">{template.description}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </section>
            <section className="space-y-4">
              <div className="space-y-4">
                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-gray-400 uppercase">Background Type</span>
                  <div className="flex bg-gray-50 p-1 rounded-xl">
                    {(["solid", "gradient"] as const).map(t => (
                      <button 
                        key={t} 
                        onClick={() => { setConfig({...config, backgroundType: t}); setHasUnsavedChanges(true); }}
                        className={`flex-1 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all ${config.backgroundType === t || (!config.backgroundType && t === "solid") ? "bg-white shadow-sm text-indigo-600" : "text-gray-400"}`}
                      > {t} </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-gray-400 uppercase">
                    {config.backgroundType === "gradient" ? "Gradient Presets" : "Solid Presets"}
                  </span>
                  <div className={`grid ${config.backgroundType === "gradient" ? "grid-cols-6" : "grid-cols-6"} gap-2 ${config.backgroundType === "gradient" ? "max-h-56 overflow-y-auto" : "max-h-44 overflow-y-auto"} custom-scrollbar pr-1`}>
                    {config.backgroundType === "gradient" ? (
                      GRADIENT_THEMES.map(t => (
                        <button 
                          key={t.name} 
                          onClick={() => { 
                            setConfig({
                              ...config, 
                              backgroundColor: t.primary, 
                              secondaryColor: t.secondary,
                              backgroundType: "gradient"
                            }); 
                            setHasUnsavedChanges(true); 
                          }} 
                          className={`w-7 h-7 rounded-full border-2 transition-all relative overflow-hidden flex-shrink-0 ${
                            config.backgroundColor === t.primary && 
                            config.secondaryColor === t.secondary && 
                            config.backgroundType === "gradient"
                              ? "border-indigo-600 scale-110 shadow-lg ring-2 ring-indigo-200" 
                              : "border-gray-200 hover:border-gray-300"
                          }`} 
                          style={{ 
                            background: `linear-gradient(to bottom, ${t.primary}, ${t.secondary})` 
                          }} 
                          title={t.name} 
                        />
                      ))
                    ) : (
                      SOLID_THEMES.map(t => (
                        <button 
                          key={t.name} 
                          onClick={() => { 
                            setConfig({
                              ...config, 
                              backgroundColor: t.color, 
                              backgroundType: "solid"
                            }); 
                            setHasUnsavedChanges(true); 
                          }} 
                          className={`w-7 h-7 rounded-full border-2 transition-all flex-shrink-0 ${
                            config.backgroundColor === t.color && 
                            config.backgroundType !== "gradient"
                              ? "border-indigo-600 scale-110 shadow-lg" 
                              : "border-gray-200 hover:border-gray-300"
                          }`} 
                          style={{ backgroundColor: t.color }} 
                          title={t.name} 
                        />
                      ))
                    )}
                  </div>
                </div>
                
                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-gray-400 uppercase">{config.backgroundType === "gradient" ? "Gradient Colors" : "Custom Color"}</span>
                  <div className="flex gap-2 items-center">
                    <div className="flex flex-col items-center gap-1">
                      <input 
                        type="color" 
                        value={config.backgroundColor} 
                        onChange={(e) => { setConfig({...config, backgroundColor: e.target.value}); setHasUnsavedChanges(true); }} 
                        className="w-10 h-10 rounded-xl overflow-hidden cursor-pointer border border-gray-100 shadow-sm" 
                      />
                      <span className="text-[8px] font-bold text-gray-400 uppercase">Primary</span>
                    </div>
                    {config.backgroundType === "gradient" && (
                      <>
                        <div className="text-gray-300 font-black">→</div>
                        <div className="flex flex-col items-center gap-1">
                          <input 
                            type="color" 
                            value={config.secondaryColor || "#ffffff"} 
                            onChange={(e) => { setConfig({...config, secondaryColor: e.target.value}); setHasUnsavedChanges(true); }} 
                            className="w-10 h-10 rounded-xl overflow-hidden cursor-pointer border border-gray-100 shadow-sm" 
                          />
                          <span className="text-[8px] font-bold text-gray-400 uppercase">Second</span>
                        </div>
                      </>
                    )}
                    <input 
                      type="text" 
                      value={config.backgroundColor} 
                      onChange={(e) => { setConfig({...config, backgroundColor: e.target.value}); setHasUnsavedChanges(true); }} 
                      className="flex-1 px-3 py-2 bg-gray-50 border-0 rounded-xl text-[10px] font-mono font-bold focus:ring-2 focus:ring-indigo-500 outline-none h-10 self-start mt-0" 
                    />
                  </div>
                </div>
              </div>
            </section>

            <div className="h-px bg-gray-100" />

     

            <div className="h-px bg-gray-100" />

            <section>
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-4 block">Pro Library</label>
              <div className="grid grid-cols-2 gap-3">
                {COMPONENT_TYPES.map((comp) => (
                  <button key={comp.type} onClick={() => addComponent(comp.type)} className="flex flex-col items-center justify-center p-4 rounded-2xl border border-gray-100 bg-white hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-50 transition-all group">
                    <div className={`w-10 h-10 ${comp.bg} ${comp.color} rounded-xl flex items-center justify-center text-lg mb-2 group-hover:scale-110 transition-transform font-bold`}>{comp.icon}</div>
                    <span className="text-[10px] font-bold text-gray-600 uppercase">{comp.label}</span>
                  </button>
                ))}
              </div>
            </section>
          </div>
          
          <div className="p-6 bg-gray-50 border-t border-gray-100">
            <div className="flex items-center gap-3 p-4 bg-white rounded-2xl border border-gray-200 shadow-sm">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-black text-sm uppercase">QR</div>
              <div>
                <p className="text-[10px] font-black text-gray-400 uppercase">Tracking Link</p>
                <p className="text-[11px] font-bold text-indigo-600 break-all truncate w-40">{config.qrUrl}</p>
              </div>
            </div>
          </div>
        </aside>

        <main className="flex-1 overflow-y-auto p-12 flex justify-center bg-[#F8F9FB] custom-scrollbar">
          <div className="w-full max-w-md">
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
              <div className="relative mx-auto">
                <div 
                  className="w-full min-h-[844px] rounded-[3.5rem] shadow-[0_0_0_12px_#1a1a1a,0_30px_100px_rgba(0,0,0,0.2)] overflow-hidden relative border-[8px] border-[#1a1a1a] transition-all duration-500"
                  style={{ 
                    background: config.backgroundType === "gradient" 
                      ? `linear-gradient(to bottom, ${config.backgroundColor}, ${config.secondaryColor || '#ffffff'})` 
                      : config.backgroundColor 
                  }}
                >
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-7 bg-[#1a1a1a] rounded-b-[1.5rem] z-40 flex items-center justify-center">
                    <div className="w-10 h-1 bg-[#222] rounded-full mr-2" />
                    <div className="w-2 h-2 bg-[#222] rounded-full" />
                  </div>
                  
                  <div className="p-8 pt-20 h-full flex flex-col min-h-[844px] relative">
                    <SortableContext items={config.components.map((c) => c.id)} strategy={verticalListSortingStrategy}>
                      {config.components.map((component) => (
                        <SortableItem key={component.id} component={component} onEdit={handleEditComponent} onDelete={deleteComponent} isDragging={activeId === component.id} contrastColor={contrastColor} />
                      ))}
                    </SortableContext>

                    {config.components.length === 0 && (
                      <div className="text-center py-20 flex flex-col items-center animate-fade-in px-6">
                        <div className="bg-white p-6 rounded-3xl shadow-xl mb-8 border border-gray-100 flex items-center justify-center">
                          <div className="text-gray-200">
                            <svg width="120" height="120" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><rect x="7" y="7" width="3" height="3"/><rect x="14" y="7" width="3" height="3"/><rect x="7" y="14" width="3" height="3"/><path d="M14 14h3v3h-3z"/></svg>
                          </div>
                        </div>
                        <h3 className="text-xl font-black mb-4 tracking-tight" style={{ color: contrastColor }}>Ready for Customization</h3>
                        <p className="text-xs font-medium opacity-60 mb-8 max-w-[240px] leading-relaxed" style={{ color: contrastColor }}>
                           Add components to see them appear here.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <DragOverlay dropAnimation={{ duration: 250, easing: 'cubic-bezier(0.18, 0.67, 0.6, 1.22)', sideEffects: defaultDropAnimationSideEffects({ styles: { active: { opacity: '0.5' } } }) }}>
                {activeId ? (
                  <div className="w-[320px] pointer-events-none active-drag shadow-2xl">
                    <SortableItem component={config.components.find(c => c.id === activeId)!} onEdit={() => {}} onDelete={() => {}} isDragging={true} contrastColor={contrastColor} />
                  </div>
                ) : null}
              </DragOverlay>
            </DndContext>
          </div>
        </main>
      </div>

      {editingComponent && <ComponentEditor component={editingComponent} onSave={(p) => { updateComponent(editingComponent.id, p); setHasUnsavedChanges(true); }} onClose={() => setEditingComponent(null)} />}

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar { width: 5px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.1); border-radius: 10px; }
        .active-drag { cursor: grabbing !important; }
      `}</style>
    </div>
  );
}

function ComponentEditor({ component, onSave, onClose }: { component: Component; onSave: (props: Record<string, any>) => void; onClose: () => void; }) {
  const getDefaultPropsForType = (type: string, existingProps: Record<string, any>): Record<string, any> => {
    const defaults: Record<string, any> = { ...existingProps };
    if (type === "heading" || type === "text") {
      defaults.align = defaults.align || "center";
      defaults.fontSize = defaults.fontSize || (type === "heading" ? "32px" : "16px");
      defaults.content = defaults.content || "";
    }
    if (type === "button") {
      defaults.backgroundColor = defaults.backgroundColor || "#4f46e5";
      defaults.color = defaults.color || "#ffffff";
      defaults.text = defaults.text || "Visit Site";
      defaults.link = defaults.link || "";
    }
    if (type === "image") {
      defaults.src = defaults.src || "";
      defaults.borderRadius = defaults.borderRadius || "12px";
    }
    if (type === "video") {
      defaults.url = defaults.url || "";
    }
    if (type === "faq") {
      defaults.items = defaults.items || [{ q: "What services do you offer?", a: "We offer professional web design and QR solutions." }];
    }
    if (type === "social") {
      defaults.links = defaults.links || [{ platform: "Instagram", url: "" }];
    }
    if (type === "contact") {
      defaults.email = defaults.email || "";
      defaults.buttonText = defaults.buttonText || "Send Message";
    }
    if (type === "map") {
      defaults.address = defaults.address || "New York, NY";
    }
    if (type === "divider") {
      defaults.thickness = defaults.thickness || "1px";
      defaults.color = defaults.color || "#e5e7eb";
    }
    if (type === "spacer") {
       defaults.height = defaults.height || "24px";
       defaults.showColor = defaults.showColor || false;
       defaults.color = defaults.color || "#e5e7eb";
    }
    return defaults;
  };

  const [props, setProps] = useState(() => getDefaultPropsForType(component.type, component.props));
  const [activeTab, setActiveTab] = useState<"content" | "style">("content");

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-[100] p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-[2.5rem] shadow-2xl max-w-md w-full overflow-hidden border border-white/20">
        <div className="px-8 py-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
          <div>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Editing Component</p>
            <h2 className="font-black text-gray-900 text-lg uppercase">{component.type}</h2>
          </div>
          <button onClick={onClose} className="w-10 h-10 bg-white rounded-full shadow-sm border border-gray-100 flex items-center justify-center hover:bg-gray-50 transition-all">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        <div className="flex px-8 border-b border-gray-100 bg-gray-50/30">
          <button onClick={() => setActiveTab("content")} className={`py-4 text-xs font-black uppercase tracking-widest border-b-2 transition-all mr-6 ${activeTab === "content" ? "border-indigo-600 text-indigo-600" : "border-transparent text-gray-400"}`}>Content</button>
          <button onClick={() => setActiveTab("style")} className={`py-4 text-xs font-black uppercase tracking-widest border-b-2 transition-all ${activeTab === "style" ? "border-indigo-600 text-indigo-600" : "border-transparent text-gray-400"}`}>Appearance</button>
        </div>
        
        <div className="p-8 max-h-[60vh] overflow-y-auto custom-scrollbar">
          {activeTab === "content" ? (
            <div className="space-y-6 animate-in slide-in-from-left-2 duration-200">
              {(component.type === "heading" || component.type === "text") && (
                <div className="space-y-2">
                  <span className="text-xs font-bold text-gray-700">Content</span>
                  <textarea value={props.content || ""} onChange={(e) => setProps({...props, content: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border-0 rounded-2xl text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none" rows={4} />
                </div>
              )}
              {component.type === "button" && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-gray-700">Label</span>
                    <input type="text" value={props.text || ""} onChange={(e) => setProps({...props, text: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border-0 rounded-2xl text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none" />
                  </div>
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-gray-700">URL</span>
                    <input type="text" value={props.link || ""} onChange={(e) => setProps({...props, link: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border-0 rounded-2xl text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="https://" />
                  </div>
                </div>
              )}
              {component.type === "image" && (
                <div className="space-y-2">
                  <span className="text-xs font-bold text-gray-700">Image Source</span>
                  <input type="text" value={props.src || ""} onChange={(e) => setProps({...props, src: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border-0 rounded-2xl text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="https://..." />
                </div>
              )}
              {component.type === "video" && (
                <div className="space-y-2">
                  <span className="text-xs font-bold text-gray-700">YouTube/Vimeo URL</span>
                  <input type="text" value={props.url || ""} onChange={(e) => setProps({...props, url: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border-0 rounded-2xl text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="https://youtube.com/watch?v=..." />
                </div>
              )}
              {component.type === "social" && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-gray-700">Social Profiles</span>
                    <button 
                      onClick={() => setProps({...props, links: [...(props.links || []), { platform: "Instagram", url: "" }]})}
                      className="text-[10px] font-black text-indigo-600 uppercase bg-indigo-50 px-3 py-1.5 rounded-full hover:bg-indigo-100 transition-all"
                    >
                      + Add Link
                    </button>
                  </div>
                  <div className="space-y-3">
                    {(props.links || []).map((link: any, i: number) => (
                      <div key={i} className="flex gap-2 items-center bg-gray-50 p-3 rounded-2xl border border-gray-100">
                        <select 
                          value={link.platform} 
                          onChange={(e) => {
                            const newLinks = [...props.links];
                            newLinks[i].platform = e.target.value;
                            setProps({...props, links: newLinks});
                          }}
                          className="bg-white border-0 rounded-xl text-xs font-bold p-2 focus:ring-2 focus:ring-indigo-500 outline-none"
                        >
                          {["Instagram", "Twitter", "LinkedIn", "GitHub", "YouTube", "Website"].map(p => (
                            <option key={p} value={p}>{p}</option>
                          ))}
                        </select>
                        <input 
                          type="text" 
                          value={link.url} 
                          onChange={(e) => {
                            const newLinks = [...props.links];
                            newLinks[i].url = e.target.value;
                            setProps({...props, links: newLinks});
                          }}
                          placeholder="https://..."
                          className="flex-1 bg-white border-0 rounded-xl text-xs p-2 focus:ring-2 focus:ring-indigo-500 outline-none" 
                        />
                        <button 
                          onClick={() => {
                            const newLinks = props.links.filter((_: any, idx: number) => idx !== i);
                            setProps({...props, links: newLinks});
                          }}
                          className="p-2 text-red-400 hover:text-red-600 transition-colors"
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {component.type === "faq" && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-gray-700">FAQ Items</span>
                    <button 
                      onClick={() => setProps({...props, items: [...(props.items || []), { q: "New Question", a: "New Answer" }]})}
                      className="text-[10px] font-black text-indigo-600 uppercase bg-indigo-50 px-3 py-1.5 rounded-full hover:bg-indigo-100 transition-all"
                    >
                      + Add Item
                    </button>
                  </div>
                  <div className="space-y-4">
                    {(props.items || []).map((item: any, i: number) => (
                      <div key={i} className="bg-gray-50 p-4 rounded-2xl border border-gray-100 space-y-2 relative group/item">
                        <button 
                          onClick={() => {
                            const newItems = props.items.filter((_: any, idx: number) => idx !== i);
                            setProps({...props, items: newItems});
                          }}
                          className="absolute -top-2 -right-2 bg-white shadow-md rounded-full p-1.5 text-red-400 hover:text-red-600 opacity-0 group-hover/item:opacity-100 transition-all"
                        >
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                        </button>
                        <input 
                          type="text" 
                          value={item.q} 
                          onChange={(e) => {
                            const newItems = [...props.items];
                            newItems[i].q = e.target.value;
                            setProps({...props, items: newItems});
                          }}
                          placeholder="Question"
                          className="w-full bg-white border-0 rounded-xl text-xs font-bold p-3 focus:ring-2 focus:ring-indigo-500 outline-none" 
                        />
                        <textarea 
                          value={item.a} 
                          onChange={(e) => {
                            const newItems = [...props.items];
                            newItems[i].a = e.target.value;
                            setProps({...props, items: newItems});
                          }}
                          placeholder="Answer"
                          rows={2}
                          className="w-full bg-white border-0 rounded-xl text-xs p-3 focus:ring-2 focus:ring-indigo-500 outline-none" 
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {component.type === "map" && (
                <div className="space-y-2">
                  <span className="text-xs font-bold text-gray-700">Address / Location</span>
                  <input type="text" value={props.address || ""} onChange={(e) => setProps({...props, address: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border-0 rounded-2xl text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="e.g. 1600 Amphitheatre Parkway, Mountain View, CA" />
                </div>
              )}
              {component.type === "contact" && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-gray-700">Destination Email</span>
                    <input type="email" value={props.email || ""} onChange={(e) => setProps({...props, email: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border-0 rounded-2xl text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="your@email.com" />
                  </div>
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-gray-700">Button Label</span>
                    <input type="text" value={props.buttonText || "Send Message"} onChange={(e) => setProps({...props, buttonText: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border-0 rounded-2xl text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none" />
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-6 animate-in slide-in-from-right-2 duration-200">
              {(component.type === "heading" || component.type === "text") && (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <span className="text-xs font-bold text-gray-700">Alignment</span>
                      <div className="flex bg-gray-50 p-1 rounded-xl">
                        {["left", "center", "right"].map(a => (
                          <button key={a} onClick={() => setProps({...props, align: a})} className={`flex-1 py-2 rounded-lg transition-all ${(props.align || "center") === a ? "bg-white shadow-sm text-indigo-600" : "text-gray-400"}`}>
                            <div className="text-xs font-black uppercase tracking-tighter">{a[0]}</div>
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <span className="text-xs font-bold text-gray-700">Size</span>
                      <select value={props.fontSize || (component.type === "heading" ? "32px" : "16px")} onChange={(e) => setProps({...props, fontSize: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border-0 rounded-2xl text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none">
                        {component.type === "heading" ? (
                          <>
                            <option value="20px">Small</option>
                            <option value="28px">Medium</option>
                            <option value="36px">Large</option>
                            <option value="48px">X-Large</option>
                          </>
                        ) : (
                          <>
                            <option value="12px">Small</option>
                            <option value="16px">Medium</option>
                            <option value="18px">Large</option>
                            <option value="20px">X-Large</option>
                          </>
                        )}
                      </select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-gray-700">Text Color</span>
                    <div className="flex gap-3">
                      <input type="color" value={props.color || "#000000"} onChange={(e) => setProps({...props, color: e.target.value})} className="w-10 h-10 rounded-xl overflow-hidden cursor-pointer" />
                      <input type="text" value={props.color || "#000000"} onChange={(e) => setProps({...props, color: e.target.value})} className="flex-1 px-4 py-3 bg-gray-50 border-0 rounded-2xl text-xs font-mono" />
                    </div>
                  </div>
                </div>
              )}
              {component.type === "spacer" && (
                <div className="space-y-6">
                   <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-gray-700">Height</span>
                        <span className="text-[10px] font-mono font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">{props.height}</span>
                      </div>
                      <input type="range" min="10" max="200" step="1" value={parseInt(props.height || "24")} onChange={(e) => setProps({...props, height: e.target.value + 'px'})} className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600" />
                   </div>
                   <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-gray-700">Background Block</span>
                      <button onClick={() => setProps({...props, showColor: !props.showColor})} className={`w-12 h-6 rounded-full transition-all relative ${props.showColor ? 'bg-indigo-600' : 'bg-gray-200'}`}>
                         <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${props.showColor ? 'left-7' : 'left-1'}`} />
                      </button>
                   </div>
                   {props.showColor && (
                      <div className="space-y-2">
                        <span className="text-xs font-bold text-gray-700">Block Color</span>
                        <div className="flex gap-3">
                          <input type="color" value={props.color || "#e5e7eb"} onChange={(e) => setProps({...props, color: e.target.value})} className="w-10 h-10 rounded-xl overflow-hidden cursor-pointer" />
                          <input type="text" value={props.color || "#e5e7eb"} onChange={(e) => setProps({...props, color: e.target.value})} className="flex-1 px-4 py-3 bg-gray-50 border-0 rounded-2xl text-xs font-mono" />
                        </div>
                      </div>
                   )}
                </div>
              )}
              {component.type === "image" && (
                <div className="space-y-2">
                  <span className="text-xs font-bold text-gray-700">Border Radius</span>
                  <input type="text" value={props.borderRadius || "12px"} onChange={(e) => setProps({...props, borderRadius: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border-0 rounded-2xl text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="12px" />
                </div>
              )}
              {component.type === "divider" && (
                <div className="space-y-6">
                   <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-gray-700">Thickness</span>
                        <span className="text-[10px] font-mono font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">{props.thickness}</span>
                      </div>
                      <input type="range" min="1" max="10" step="1" value={parseInt(props.thickness || "1")} onChange={(e) => setProps({...props, thickness: e.target.value + 'px'})} className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600" />
                   </div>
                   <div className="space-y-2">
                        <span className="text-xs font-bold text-gray-700">Line Color</span>
                        <div className="flex gap-3">
                          <input type="color" value={props.color || "#e5e7eb"} onChange={(e) => setProps({...props, color: e.target.value})} className="w-10 h-10 rounded-xl overflow-hidden cursor-pointer" />
                          <input type="text" value={props.color || "#e5e7eb"} onChange={(e) => setProps({...props, color: e.target.value})} className="flex-1 px-4 py-3 bg-gray-50 border-0 rounded-2xl text-xs font-mono" />
                        </div>
                   </div>
                </div>
              )}
              {component.type === "video" && (
                <div className="space-y-2">
                  <span className="text-xs font-bold text-gray-700">Border Radius</span>
                  <input type="text" value={props.borderRadius || "16px"} onChange={(e) => setProps({...props, borderRadius: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border-0 rounded-2xl text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="16px" />
                </div>
              )}
              {component.type === "button" && (
                <div className="space-y-6">
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-gray-700">Background Color</span>
                    <div className="flex gap-3">
                      <input type="color" value={props.backgroundColor || "#4f46e5"} onChange={(e) => setProps({...props, backgroundColor: e.target.value})} className="w-12 h-12 rounded-xl border-0 p-0 cursor-pointer overflow-hidden shadow-sm" />
                      <input type="text" value={props.backgroundColor || "#4f46e5"} onChange={(e) => setProps({...props, backgroundColor: e.target.value})} className="flex-1 px-4 py-3 bg-gray-50 border-0 rounded-2xl text-sm font-mono font-bold" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-gray-700">Text Color</span>
                    <div className="flex gap-3">
                      <input type="color" value={props.color || "#ffffff"} onChange={(e) => setProps({...props, color: e.target.value})} className="w-12 h-12 rounded-xl border-0 p-0 cursor-pointer overflow-hidden shadow-sm" />
                      <input type="text" value={props.color || "#ffffff"} onChange={(e) => setProps({...props, color: e.target.value})} className="flex-1 px-4 py-3 bg-gray-50 border-0 rounded-2xl text-sm font-mono font-bold" />
                    </div>
                  </div>
                </div>
              )}
              {component.type === "faq" && (
                <div className="space-y-6">
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-gray-700">Background Color</span>
                    <div className="flex gap-3">
                      <input type="color" value={props.backgroundColor || "rgba(255,255,255,0.05)"} onChange={(e) => setProps({...props, backgroundColor: e.target.value})} className="w-10 h-10 rounded-xl overflow-hidden cursor-pointer" />
                      <input type="text" value={props.backgroundColor || "rgba(255,255,255,0.05)"} onChange={(e) => setProps({...props, backgroundColor: e.target.value})} className="flex-1 px-4 py-3 bg-gray-50 border-0 rounded-2xl text-xs font-mono" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-gray-700">Text Color</span>
                    <div className="flex gap-3">
                      <input type="color" value={props.color || "#000000"} onChange={(e) => setProps({...props, color: e.target.value})} className="w-10 h-10 rounded-xl overflow-hidden cursor-pointer" />
                      <input type="text" value={props.color || "#000000"} onChange={(e) => setProps({...props, color: e.target.value})} className="flex-1 px-4 py-3 bg-gray-50 border-0 rounded-2xl text-xs font-mono" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-gray-700">Border Radius</span>
                    <input type="text" value={props.borderRadius || "16px"} onChange={(e) => setProps({...props, borderRadius: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border-0 rounded-2xl text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="16px" />
                  </div>
                </div>
              )}
              {component.type === "contact" && (
                <div className="space-y-6">
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-gray-700">Form Background</span>
                    <div className="flex gap-3">
                      <input type="color" value={props.backgroundColor || "#ffffff"} onChange={(e) => setProps({...props, backgroundColor: e.target.value})} className="w-10 h-10 rounded-xl overflow-hidden cursor-pointer" />
                      <input type="text" value={props.backgroundColor || "#ffffff"} onChange={(e) => setProps({...props, backgroundColor: e.target.value})} className="flex-1 px-4 py-3 bg-gray-50 border-0 rounded-2xl text-xs font-mono" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-gray-700">Button Color</span>
                    <div className="flex gap-3">
                      <input type="color" value={props.buttonColor || "#4f46e5"} onChange={(e) => setProps({...props, buttonColor: e.target.value})} className="w-10 h-10 rounded-xl overflow-hidden cursor-pointer" />
                      <input type="text" value={props.buttonColor || "#4f46e5"} onChange={(e) => setProps({...props, buttonColor: e.target.value})} className="flex-1 px-4 py-3 bg-gray-50 border-0 rounded-2xl text-xs font-mono" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-gray-700">Border Radius</span>
                    <input type="text" value={props.borderRadius || "24px"} onChange={(e) => setProps({...props, borderRadius: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border-0 rounded-2xl text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="24px" />
                  </div>
                </div>
              )}
              {component.type === "map" && (
                <div className="space-y-6">
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-gray-700">Height</span>
                    <div className="flex justify-between items-center">
                      <input type="range" min="150" max="500" step="10" value={parseInt(props.height || "250")} onChange={(e) => setProps({...props, height: e.target.value})} className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600 mr-3" />
                      <span className="text-[10px] font-mono font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">{props.height || "250"}px</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-gray-700">Border Radius</span>
                    <input type="text" value={props.borderRadius || "24px"} onChange={(e) => setProps({...props, borderRadius: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border-0 rounded-2xl text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="24px" />
                  </div>
                </div>
              )}
              {component.type === "social" && (
                <div className="space-y-6">
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-gray-700">Icon Background</span>
                    <div className="flex gap-3">
                      <input type="color" value={props.backgroundColor || "rgba(255,255,255,0.1)"} onChange={(e) => setProps({...props, backgroundColor: e.target.value})} className="w-10 h-10 rounded-xl overflow-hidden cursor-pointer" />
                      <input type="text" value={props.backgroundColor || "rgba(255,255,255,0.1)"} onChange={(e) => setProps({...props, backgroundColor: e.target.value})} className="flex-1 px-4 py-3 bg-gray-50 border-0 rounded-2xl text-xs font-mono" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-gray-700">Icon Size</span>
                    <div className="flex justify-between items-center">
                      <input type="range" min="30" max="80" step="5" value={parseInt(props.iconSize || "50")} onChange={(e) => setProps({...props, iconSize: e.target.value})} className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600 mr-3" />
                      <span className="text-[10px] font-mono font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">{props.iconSize || "50"}px</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-gray-700">Border Radius</span>
                    <input type="text" value={props.borderRadius || "16px"} onChange={(e) => setProps({...props, borderRadius: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border-0 rounded-2xl text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="16px" />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="p-8 bg-gray-50/50 flex gap-4">
          <button onClick={() => onSave(props)} className="flex-1 py-4 bg-indigo-600 text-white font-black uppercase tracking-[0.2em] text-xs rounded-2xl hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all active:scale-[0.98]">Update Component</button>
          <button onClick={onClose} className="px-8 py-4 bg-white text-gray-500 font-black uppercase tracking-[0.2em] text-xs rounded-2xl border border-gray-200 hover:bg-gray-50 transition-all">Cancel</button>
        </div>
      </div>
    </div>
  );
}
