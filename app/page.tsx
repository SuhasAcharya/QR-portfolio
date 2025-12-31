"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Link from "next/link";

export default function Home() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated") {
      router.push("/dashboard");
    }
  }, [status, router]);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  const features = [
    {
      icon: "✨",
      title: "Visual Editor",
      description: "A professional drag-and-drop canvas designed for creators and businesses.",
      color: "bg-blue-500"
    },
    {
      icon: "📱",
      title: "Dynamic QR",
      description: "Update your page content anytime without changing your printed QR code.",
      color: "bg-purple-500"
    },
    {
      icon: "🎨",
      title: "Personal Brand",
      description: "Full control over colors, typography, and layout to match your identity.",
      color: "bg-emerald-500"
    },
    {
      icon: "🔗",
      title: "Bio Links",
      description: "The perfect 'Link in Bio' solution for your social media profiles.",
      color: "bg-orange-500"
    },
    {
      icon: "⚡",
      title: "Instant Loading",
      description: "Optimized for speed so your visitors never have to wait.",
      color: "bg-red-500"
    },
    {
      icon: "🆓",
      title: "Always Free",
      description: "Start building your digital presence today at zero cost.",
      color: "bg-indigo-500"
    },
  ];

  return (
    <div className="min-h-screen bg-white text-gray-900 selection:bg-indigo-100 selection:text-indigo-700 font-sans">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-md z-50 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
              <span className="text-white font-bold text-xl">Q</span>
            </div>
            <span className="text-xl font-black tracking-tight text-gray-900">QR PORTFOLIO</span>
          </div>
          <div className="flex items-center gap-6">
            <Link href="/login" className="text-sm font-semibold text-gray-600 hover:text-gray-900 transition-colors">Sign In</Link>
            <Link 
              href="/register" 
              className="bg-gray-900 text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-gray-800 transition-all hover:shadow-xl active:scale-95"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-40 pb-24 px-6">
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 mb-8 animate-fade-in">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
            </span>
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest">New: Mobile-First Editor</span>
          </div>
          
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter text-gray-900 mb-8 leading-[0.9]">
            The Digital Front Door <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600">
              For Your Brand.
            </span>
          </h1>
          
          <p className="text-xl md:text-2xl text-gray-500 mb-12 max-w-2xl mx-auto leading-relaxed font-medium">
            Create a beautiful, customizable landing page for your QR code in minutes. No design skills required.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link
              href="/register"
              className="group relative px-10 py-5 bg-indigo-600 text-white rounded-2xl font-black text-lg hover:bg-indigo-700 transition-all hover:shadow-2xl hover:shadow-indigo-200 active:scale-95"
            >
              Start Building Now
              <span className="inline-block ml-2 group-hover:translate-x-1 transition-transform">→</span>
            </Link>
            <p className="text-sm text-gray-400 font-medium">No credit card required</p>
          </div>
        </div>
      </section>

      {/* Visual Preview / App Showcase */}
      <section className="py-12 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-gray-200 bg-gray-50 p-4 md:p-8 animate-fade-in">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden h-[500px] flex items-center justify-center">
               <div className="text-center">
                  <div className="text-6xl mb-4">✨</div>
                  <p className="text-gray-400 font-bold tracking-tight">INTERACTIVE EDITOR PREVIEW</p>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-32 px-6 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-black tracking-tight text-gray-900 mb-4">
              Everything You Need to Shine
            </h2>
            <p className="text-lg text-gray-500 font-medium max-w-xl mx-auto">
              Powerful features that give you total control over how you present yourself to the world.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-white p-10 rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-xl hover:shadow-gray-200/50 transition-all group"
              >
                <div className={`w-14 h-14 ${feature.color} rounded-2xl flex items-center justify-center text-2xl mb-6 shadow-lg shadow-gray-100 group-hover:scale-110 transition-transform`}>
                  {feature.icon}
                </div>
                <h3 className="text-xl font-black text-gray-900 mb-3 tracking-tight">{feature.title}</h3>
                <p className="text-gray-500 font-medium leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
            {[
              { step: "01", title: "Create Account", text: "Sign up in 30 seconds and get your permanent unique QR code immediately." },
              { step: "02", title: "Design Page", text: "Use our visual canvas to add links, images, and text. Watch it come to life." },
              { step: "03", title: "Share Everywhere", text: "Download your QR code for print or use your custom URL for social media bios." }
            ].map((item, i) => (
              <div key={i} className="relative">
                <span className="text-8xl font-black text-gray-50 absolute -top-12 -left-4 z-0">{item.step}</span>
                <div className="relative z-10">
                  <h3 className="text-2xl font-black text-gray-900 mb-4 tracking-tight">{item.title}</h3>
                  <p className="text-gray-500 font-medium leading-relaxed">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto bg-gray-900 rounded-[3rem] p-12 md:p-24 text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/20 blur-[100px] rounded-full" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/20 blur-[100px] rounded-full" />
          
          <h2 className="text-4xl md:text-6xl font-black text-white mb-8 tracking-tight leading-[0.9]">
            Ready to claim <br /> your digital space?
          </h2>
          <Link
            href="/register"
            className="inline-block px-12 py-6 bg-white text-gray-900 rounded-2xl font-black text-xl hover:bg-gray-100 transition-all hover:scale-105 active:scale-95 shadow-2xl"
          >
            Get Started for Free
          </Link>
        </div>
      </section>

      {/* Modern Footer */}
      <footer className="py-20 px-6 border-t border-gray-100">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-10">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gray-900 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">Q</span>
            </div>
            <span className="font-black tracking-tight text-gray-900">QR PORTFOLIO</span>
          </div>
          
          <div className="flex gap-8 text-sm font-bold text-gray-400">
            <Link href="/login" className="hover:text-gray-900">Sign In</Link>
            <Link href="/register" className="hover:text-gray-900">Sign Up</Link>
            <a href="#" className="hover:text-gray-900">Terms</a>
            <a href="#" className="hover:text-gray-900">Privacy</a>
          </div>
          
          <p className="text-sm font-medium text-gray-400">
            &copy; {new Date().getFullYear()} QR Portfolio. Built for the modern web.
          </p>
        </div>
      </footer>
    </div>
  );
}
