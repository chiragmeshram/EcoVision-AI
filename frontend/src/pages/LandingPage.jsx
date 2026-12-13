import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Camera,
  CheckCircle2,
  Leaf,
  Recycle,
  ShieldCheck,
  Sparkles,
  UploadCloud,
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

const FEATURES = [
  {
    icon: Sparkles,
    title: 'Gemini Vision AI Classification',
    description:
      'Analyze waste photos server-side with Google Gemini Vision to identify primary materials across five core recycling categories.',
  },
  {
    icon: Recycle,
    title: 'Practical Recycling Guidance',
    description:
      'Receive actionable preparation steps, bin suggestions, and realistic local facility caveats for Plastic, Paper, Metal, Glass, and Organic waste.',
  },
  {
    icon: BarChart3,
    title: 'Real-Time Personal Analytics',
    description:
      'Track your identified items, category distribution, and biodegradable ratios directly from your persisted database history.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure & Private by Design',
    description:
      'Protected by JWT authentication, bcrypt password hashing, strict file validation, and user-isolated waste records.',
  },
]

const STEPS = [
  {
    step: '01',
    icon: UploadCloud,
    title: 'Upload a Waste Photo',
    description:
      'Drag and drop or select a clear JPG, PNG, or WEBP image of any household or workplace waste item.',
  },
  {
    step: '02',
    icon: Camera,
    title: 'AI Material Analysis',
    description:
      'Our backend sends the image to Gemini Vision (or clearly labeled Demo Mode if unconfigured) and validates waste relevance.',
  },
  {
    step: '03',
    icon: BookOpen,
    title: 'Follow Disposal Steps',
    description:
      'View the material type, biodegradability, suggested bin, preparation steps, and environmental benefits.',
  },
]

export default function LandingPage() {
  const { isAuthenticated } = useAuth()

  return (
    <div className="min-h-screen bg-[#F8FAF8] text-[#1F2937] flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#14532D] flex items-center justify-center">
              <Leaf className="w-5 h-5 text-[#10B981]" />
            </div>
            <span className="font-bold text-lg text-[#14532D] tracking-tight">EcoVision AI</span>
          </Link>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#14532D] text-white text-sm font-semibold hover:bg-[#0F3F22] transition"
              >
                Open Dashboard
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-[#14532D] hover:bg-emerald-50 transition"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#14532D] text-white text-sm font-semibold hover:bg-[#0F3F22] transition shadow-xs"
                >
                  Get Started
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100/80 text-[#14532D] text-xs font-semibold border border-emerald-200">
              <Sparkles className="w-3.5 h-3.5 text-[#10B981]" />
              <span>AI-Powered Waste Identification & Recycling Assistant</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#14532D] tracking-tight leading-[1.1]">
              Make Every Waste Count.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
              EcoVision AI helps individuals and campuses identify waste materials from everyday
              photos, separate recyclables accurately, and follow practical, contamination-free
              disposal instructions powered by multimodal vision AI.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to={isAuthenticated ? '/identify' : '/register'}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#14532D] hover:bg-[#0F3F22] text-white font-semibold shadow-sm transition"
              >
                Get Started
                <ArrowRight className="w-4 h-4 text-[#10B981]" />
              </Link>
              <Link
                to={isAuthenticated ? '/guide' : '/login'}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white border border-slate-200 hover:border-[#10B981] text-[#1F2937] font-semibold transition"
              >
                {isAuthenticated ? 'Explore Recycling Guide' : 'Sign In to Account'}
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-4 text-xs font-medium text-slate-600">
              {['Plastic', 'Paper', 'Metal', 'Glass', 'Organic'].map((cat) => (
                <span key={cat} className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                  {cat}
                </span>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-white border border-slate-200/90 shadow-lg p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
                    <Recycle className="w-5 h-5 text-[#10B981]" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#1F2937]">Sample Classification Card</p>
                    <p className="text-xs text-slate-500">Structured AI Waste Intelligence</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-[#14532D] text-xs font-semibold border border-emerald-200">
                  Plastic
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-xl bg-[#F8FAF8] p-3 border border-slate-100">
                  <p className="text-xs text-slate-500">Identified Item</p>
                  <p className="font-semibold text-[#1F2937] mt-0.5">PET Water Bottle</p>
                </div>
                <div className="rounded-xl bg-[#F8FAF8] p-3 border border-slate-100">
                  <p className="text-xs text-slate-500">Material Type</p>
                  <p className="font-semibold text-[#1F2937] mt-0.5">PET (#1 Plastic)</p>
                </div>
                <div className="rounded-xl bg-[#F8FAF8] p-3 border border-slate-100">
                  <p className="text-xs text-slate-500">Biodegradable</p>
                  <p className="font-semibold text-slate-700 mt-0.5">Non-Biodegradable</p>
                </div>
                <div className="rounded-xl bg-[#F8FAF8] p-3 border border-slate-100">
                  <p className="text-xs text-slate-500">Suggested Bin</p>
                  <p className="font-semibold text-[#14532D] mt-0.5">Dry Recyclables</p>
                </div>
              </div>

              <div className="rounded-xl bg-emerald-50/70 border border-emerald-200/80 p-3.5 text-xs text-[#14532D] leading-relaxed">
                <strong>Preparation tip:</strong> Empty liquids, rinse lightly, and let dry before
                placing in dry recycling. Check local rules for #1 PET acceptance.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-bold uppercase tracking-wider text-[#10B981]">
              Platform Capabilities
            </p>
            <h2 className="text-3xl font-bold text-[#14532D] mt-2">
              Designed for accurate sorting and real environmental impact
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="rounded-2xl border border-slate-200/80 bg-[#F8FAF8] p-6 hover:border-[#10B981]/60 hover:shadow-sm transition"
              >
                <div className="w-11 h-11 rounded-xl bg-[#14532D] text-white flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-[#10B981]" />
                </div>
                <h3 className="text-base font-bold text-[#1F2937] mb-2">{title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-bold uppercase tracking-wider text-[#10B981]">
              How It Works
            </p>
            <h2 className="text-3xl font-bold text-[#14532D] mt-2">
              From photo to responsible disposal in three steps
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {STEPS.map(({ step, icon: Icon, title, description }) => (
              <div
                key={step}
                className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-xs relative"
              >
                <span className="text-xs font-bold text-[#10B981] bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                  Step {step}
                </span>
                <div className="w-11 h-11 rounded-xl bg-emerald-50 text-[#14532D] flex items-center justify-center mt-4 mb-3">
                  <Icon className="w-5 h-5 text-[#14532D]" />
                </div>
                <h3 className="text-lg font-bold text-[#1F2937] mb-2">{title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200 bg-white py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <Leaf className="w-4 h-4 text-[#10B981]" />
            <span className="font-semibold text-[#14532D]">EcoVision AI</span>
            <span>— AI-Powered Waste Identification & Recycling Recommendation System</span>
          </div>
          <span>Supports Plastic, Paper, Metal, Glass & Organic waste streams</span>
        </div>
      </footer>
    </div>
  )
}
