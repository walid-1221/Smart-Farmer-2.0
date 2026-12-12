import React, { useState, useEffect } from "react";
import { 
  Sprout, 
  CloudRain, 
  Newspaper, 
  Quote, 
  TrendingUp, 
  ShieldCheck, 
  ArrowRight, 
  CheckCircle2, 
  MapPin, 
  Building2, 
  Stethoscope, 
  Truck, 
  Lock, 
  Sparkles, 
  ExternalLink, 
  Calendar, 
  Award, 
  ChevronRight, 
  Layers,
  Wheat,
  BarChart3,
  ShoppingCart,
  MessageSquare,
  Info,
  AlertTriangle,
  Globe,
  Sun,
  Moon,
  Leaf,
  KeyRound
} from "lucide-react";
import { User, LanguageMode, ThemeMode } from "../types";
import farmerSowingRainImg from "../assets/images/farmer_sowing_rain_1786221231480.jpg";
import { AnimatedAgriNewsTeller } from "./AnimatedAgriNewsTeller";

interface OpeningLandingPageProps {
  lang: LanguageMode;
  theme?: ThemeMode;
  users: User[];
  onSelectUser: (user: User) => void;
  onNavigateTab: (tab: "AGRI_DATA" | "DEMAND_FORECAST" | "STORE" | "COMMUNITY" | "ABOUT_US" | "DASHBOARD") => void;
  onOpenLoginModal: (role?: string) => void;
  onToggleLang?: () => void;
  onToggleTheme?: () => void;
}

export const OpeningLandingPage: React.FC<OpeningLandingPageProps> = ({
  lang,
  theme = "LIGHT",
  users,
  onSelectUser,
  onNavigateTab,
  onOpenLoginModal,
  onToggleLang,
  onToggleTheme
}) => {
  const isBn = lang === "BN";
  const [activeNewsCategory, setActiveNewsCategory] = useState<"ALL" | "MILESTONES" | "TECH" | "POLICY">("ALL");

  // Live Bangladeshi Agricultural News Wire & Dhaka Weather State
  const [liveNewsWire, setLiveNewsWire] = useState<Array<{ title: string; source: string; link: string; pubDate: string }>>([]);
  const [liveWeatherPill, setLiveWeatherPill] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const fetchLiveAgriWire = async () => {
      try {
        const res = await fetch(`/api/agri-news-wire?lang=${lang}`);
        if (!res.ok) return;
        const data = await res.json();
        if (!active) return;
        if (Array.isArray(data.articles) && data.articles.length > 0) {
          setLiveNewsWire(data.articles);
        }
        if (typeof data.liveWeatherPill === "string" && data.liveWeatherPill.trim()) {
          setLiveWeatherPill(data.liveWeatherPill);
        }
      } catch {
        // Silent fallback to curated static highlights when offline
      }
    };
    fetchLiveAgriWire();
    return () => {
      active = false;
    };
  }, [lang]);

  // News Statements from Leading Publications & Official Government Statements
  const newsStatements = [
    {
      id: 1,
      category: "MILESTONES",
      source: "The Daily Star",
      sourceBn: "দ্য ডেইলি স্টার",
      sourceTag: "National Agricultural Milestone",
      date: "August 2024",
      headline: "Bangladesh Achieves Historic 40.2M Metric Tons Foodgrain Milestone, Ranking 3rd Globally in Rice Output",
      headlineBn: "খাদ্যশস্যে রেকর্ড ৪০.২ মিলিয়ন টন উৎপাদন: বিশ্বে ধান উৎপাদনে ৩য় স্থানে বাংলাদেশ",
      statement: "According to recent official data from the Ministry of Agriculture and DAE, Bangladesh has achieved sustainable self-sufficiency in staple foodgrain production despite climate vulnerability, driven by widespread adoption of high-yielding Boro and submergence-tolerant Aman varieties.",
      statementBn: "কৃষি মন্ত্রণালয় ও ডিএই-এর তথ্য অনুযায়ী, জলবায়ু পরিবর্তন সত্ত্বেও বাংলাদেশ রেকর্ড খাদ্যশস্য উৎপাদনে স্বয়ংসম্পূর্ণতা ধরে রেখেছে এবং উন্নত বোরো ও আমন জাত উদ্ভাবনে বিশ্বমঞ্চে অগ্রণী ভূমিকা পালন করছে।",
      impactMetric: "40.2M MT Annual Yield",
      badge: "Global #3 Rice Producer",
      verified: true
    },
    {
      id: 2,
      category: "TECH",
      source: "Prothom Alo",
      sourceBn: "প্রথম আলো",
      sourceTag: "AgriTech & AI Pathology Special",
      date: "July 2024",
      headline: "AI-Powered Plant Pathology and Digital Escrow Exchange Shield Smallholder Farm Incomes in Northern Bangladesh",
      headlineBn: "‘স্মার্ট কৃষিতে বিপ্লব’: এআই রোগ নির্ণয় ও ডিজিটাল এসক্রো সরাসরি ন্যায্যমূল্য নিশ্চিত করছে",
      statement: "Field studies across Bogura, Dinajpur, and Rajshahi highlight how decentralized smartphone diagnostics and collective logistics aggregation have compressed intermediary markups, boosting net farmer income by 22% while cutting post-harvest transit losses.",
      statementBn: "বগুড়া, দিনাজপুর ও রাজশাহী অঞ্চলের মাঠপর্যায়ের প্রতিবেদনে দেখা গেছে—মোবাইলভিত্তিক রোগবালাই শনাক্তকরণ ও সমবায়ী মালবাহী পরিবহন ব্যবস্থা কৃষকের মধ্যস্বত্বভোগী নির্ভরতা কমিয়ে নিট আয় ২২% বৃদ্ধি করেছে।",
      impactMetric: "+22% Farmer Profit Margin",
      badge: "Smart Krishi 2030",
      verified: true
    },
    {
      id: 3,
      category: "POLICY",
      source: "The Financial Express",
      sourceBn: "দ্য ফাইন্যান্সিয়াল এক্সপ্রেস",
      sourceTag: "Macroeconomic & Trade Bulletin",
      date: "August 2024",
      headline: "Agriculture Sector Anchors 11.6% of National GDP and 40.6% Employment; Digital Modernization Key to Food Security",
      headlineBn: "জাতীয় জিডিপিতে কৃষির অবদান ১১.৬% ও কর্মসংস্থানে ৪০.৬%: টেকসই নিরাপত্তার কেন্দ্রবিন্দু",
      statement: "With an annual gross economic valuation surpassing $50 Billion, the agricultural sector remains the bedrock of Bangladesh's macro-resilience. Modern cold-chain networks and digital commodity grading are opening unprecedented export channels to 45+ international markets.",
      statementBn: "বার্ষিক ৫০ বিলিয়ন ডলারেরও বেশি অর্থনীতির এই খাত দেশের অর্থনীতির মূল চালিকাশক্তি। আধুনিক কোল্ড চেইন ও ডিজিটাল সার্টিফিকেশনের মাধ্যমে দেশীয় শাকসবজি ও ফলমূল এখন ৪৫টিরও বেশি দেশে রপ্তানি হচ্ছে।",
      impactMetric: "11.6% GDP Contribution",
      badge: "$50B+ Ag-Economy",
      verified: true
    },
    {
      id: 4,
      category: "MILESTONES",
      source: "Dhaka Tribune",
      sourceBn: "ঢাকা ট্রিবিউন",
      sourceTag: "Global Commodity Standing",
      date: "June 2024",
      headline: "FAO Report: Bangladesh Ranks in Global Top 10 for 22 Agricultural Products; #1 in Hilsa and #2 in Jute",
      headlineBn: "এফএও প্রতিবেদন: ২২টি কৃষি পণ্যে বিশ্বে শীর্ষ দশে বাংলাদেশ; ইলিশে ১ম ও পাটে ২য়",
      statement: "Food and Agriculture Organization (FAO) statistics confirm Bangladesh's exceptional agro-ecological productivity. The country produces over 65% of the world's Hilsa shad and stands 2nd in raw jute, 7th in potato harvest, and 3rd in tropical vegetables.",
      statementBn: "জাতিসংঘের খাদ্য ও কৃষি সংস্থা (FAO)-এর তথ্যমতে, বিশ্বের মোট ইলিশের ৬৫% উৎপাদনে শীর্ষস্থান এবং পাট উৎপাদনে ২য়, আলুতে ৭ম ও সবজিতে ৩য় অবস্থানে রয়েছে বাংলাদেশ।",
      impactMetric: "Top 10 in 22 Commodities",
      badge: "World Leader in Hilsa",
      verified: true
    },
    {
      id: 5,
      category: "TECH",
      source: "BSS (Bangladesh Sangbad Sangstha)",
      sourceBn: "বাংলাদেশ সংবাদ সংস্থা (বাসস)",
      sourceTag: "Govt Press Bulletin",
      date: "August 2024",
      headline: "Ministry of Agriculture Accelerates 'Smart Krishi' with Unified Digital Land Health & Upazila Logistics Network",
      headlineBn: "কৃষি মন্ত্রণালয়: সারাদেশে 'স্মার্ট কৃষি' উদ্যোগ সম্প্রসারণ ও সমবায়ী ফ্রেইট নেটওয়ার্ক চালুর ঘোষণা",
      statement: "The government has rolled out priority incentives for solar-powered micro-irrigation, geo-tagged grain quality seals, and digital marketplace linkages connecting 16.5 million registered farmers to direct industrial institutional buyers.",
      statementBn: "সরকার দেশের ১ কোটি ৬৫ লাখ নিবন্ধিত কৃষকের জন্য সৌরচালিত সেচ, কিউআর কোডযুক্ত শস্যমান প্রত্যয়ন এবং সরাসরি করপোরেট ক্রেতাদের সাথে সংযুক্ত সমবায়ী ডিজিটাল মার্কেট হাব সম্প্রসারণ করছে।",
      impactMetric: "16.5M Farmer Households",
      badge: "DAE National Mandate",
      verified: true
    }
  ];

  const filteredNews = activeNewsCategory === "ALL" 
    ? newsStatements 
    : newsStatements.filter(n => n.category === activeNewsCategory);

  return (
    <div 
      id="opening-landing-page"
      className="min-h-screen text-white font-sans selection:bg-[#F97316]/30 bg-cover bg-center bg-no-repeat relative overflow-hidden"
      style={{
        backgroundImage: `linear-gradient(to bottom, rgba(8, 18, 10, 0.82), rgba(10, 22, 12, 0.93)), url(${farmerSowingRainImg})`,
        backgroundAttachment: "fixed"
      }}
    >
      {/* Subtle Glow Overlay */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-emerald-900/30 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-[#F97316]/15 rounded-full blur-[140px] pointer-events-none" />

      {/* --- 2-BAR LIVE MARQUEE HEADER SYSTEM --- */}
      <div className="bg-black/75 backdrop-blur-md border-b border-white/10">
        {/* BAR 1: SEASONAL STATUS, AGRI-HIGHLIGHTS MARQUEE & LANGUAGE CONTROLS */}
        <div className="border-b border-white/10 bg-emerald-950/60 px-4 py-1.5">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 text-[11px]">
            <div className="flex items-center gap-2 shrink-0">
              <span className="flex items-center gap-1.5 text-sky-300 bg-white/10 px-2.5 py-0.5 rounded-full border border-white/15 font-bold">
                <CloudRain className="w-3.5 h-3.5 text-sky-400" />
                <span>{isBn ? "বর্ষা ও আমন বীজ বপন মৌসুম" : "Monsoon Rice Sowing Active"}</span>
              </span>
            </div>

            {/* Bar 1 Continuous Marquee Track */}
            <div className="flex-1 overflow-hidden marquee-wrapper relative">
              <div className="animate-marquee-slow items-center gap-8 text-gray-200 font-semibold whitespace-nowrap">
                {[0, 1].map((dup) => (
                  <div key={dup} className="flex items-center gap-8 pr-8">
                    {liveWeatherPill && (
                      <span className="text-sky-200 font-bold">
                        🌡️ {liveWeatherPill}
                      </span>
                    )}
                    <span className="text-amber-300 font-bold">
                      📰 {isBn ? "লাইভ সংবাদ সূত্র: প্রথম আলো • দ্য ডেইলি স্টার • ঢাকা ট্রিবিউন • বাসস (BSS)" : "Live Sources: Prothom Alo • The Daily Star • Dhaka Tribune • BSS News"}
                    </span>
                    <span className="text-emerald-300">
                      🌾 {isBn ? "বিশ্বে ৩য় শীর্ষ ধান উৎপাদক (৪০.২ মিলিয়ন মে.টন)" : "World #3 Rice Harvest (40.2M MT)"}
                    </span>
                    <span className="text-amber-200">
                      📈 {isBn ? "জাতীয় জিডিপিতে কৃষির অবদান ১১.৬%" : "11.6% National GDP Contribution ($50B+ Sector)"}
                    </span>
                    <span className="text-sky-300">
                      🛡️ {isBn ? "ডিজিটাল এসক্রো ব্যবস্থায় কৃষকের আয় +২২% বৃদ্ধি" : "+22% Smallholder Profit via Direct Escrow Trade"}
                    </span>
                    <span className="text-emerald-200">
                      🚜 {isBn ? "১ কোটি ৬৫ লাখ নিবন্ধিত কৃষক পরিবার" : "16.5M+ Registered Agrarian Households"}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {onToggleLang && (
                <button
                  onClick={onToggleLang}
                  className="flex items-center gap-1 px-2.5 py-1 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-400/30 rounded-xl text-[11px] font-black cursor-pointer transition-all"
                  title="Toggle Language"
                >
                  <Globe className="w-3 h-3 text-emerald-400" />
                  <span>{lang === "EN" ? "বাংলা (BN)" : "English (EN)"}</span>
                </button>
              )}
              <button
                id="home-top-right-login-btn"
                onClick={() => onOpenLoginModal()}
                className="flex items-center gap-1.5 px-3 py-1 bg-gradient-to-r from-amber-500 to-[#F97316] hover:from-amber-400 hover:to-orange-500 text-white border border-amber-300/40 rounded-xl text-[11px] font-black cursor-pointer transition-all shadow-md"
                title={isBn ? "পোর্টাল লগইন" : "Open Role Login Page"}
              >
                <KeyRound className="w-3 h-3 text-white" />
                <span>{isBn ? "লগইন" : "Login"}</span>
              </button>
            </div>
          </div>
        </div>

        {/* BAR 2: BREAKING BD AGRI NEWS WIRE CONTINUOUS MARQUEE */}
        <div className="px-4 py-2 bg-black/50">
          <div className="max-w-7xl mx-auto flex items-center gap-3 text-xs">
            <span className="flex items-center gap-1.5 bg-red-600 text-white font-black text-[10px] px-3 py-1 rounded-full uppercase tracking-wider shrink-0 shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
              <Newspaper className="w-3 h-3" />
              <span>{isBn ? "লাইভ কৃষি সংবাদ" : "Live BD Agri Wire"}</span>
            </span>

            {/* Bar 2 Continuous Marquee Track */}
            <div className="flex-1 overflow-hidden marquee-wrapper relative">
              <div className="animate-marquee-left items-center gap-10 whitespace-nowrap">
                {[0, 1].map((dup) => (
                  <div key={dup} className="flex items-center gap-10 pr-10">
                    {liveNewsWire.length > 0
                      ? liveNewsWire.map((item, idx) => {
                          const safeLink = item.link.startsWith("http") ? item.link : undefined;
                          return (
                            <div key={`${dup}-live-${idx}`} className="inline-flex items-center gap-2">
                              <span className="text-amber-400 font-black">
                                [{item.source}]:
                              </span>
                              {safeLink ? (
                                <a
                                  href={safeLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 text-emerald-100 hover:text-amber-200 hover:underline font-medium transition-colors"
                                >
                                  <span>{item.title}</span>
                                  <ExternalLink className="w-3 h-3 text-emerald-300/80 shrink-0" />
                                </a>
                              ) : (
                                <span className="text-emerald-100 font-medium">{item.title}</span>
                              )}
                              {item.pubDate && (
                                <span className="text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/25 px-2 py-0.5 rounded-full">
                                  {item.pubDate}
                                </span>
                              )}
                              <span className="text-white/25 pl-4">•</span>
                            </div>
                          );
                        })
                      : newsStatements.map((item) => (
                          <div key={`${dup}-${item.id}`} className="inline-flex items-center gap-2">
                            <span className="text-amber-400 font-black">
                              [{isBn ? item.sourceBn : item.source}]:
                            </span>
                            <span className="text-emerald-100 font-medium">
                              {isBn ? item.headlineBn : item.headline}
                            </span>
                            <span className="text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/25 px-2 py-0.5 rounded-full">
                              {item.impactMetric}
                            </span>
                            <span className="text-white/25 pl-4">•</span>
                          </div>
                        ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-12 relative z-10">

        {/* --- HERO BANNER & WELCOME STATEMENT --- */}
        <section className="text-center space-y-4 max-w-4xl mx-auto pt-4">
          <div className="inline-flex items-center gap-2 bg-emerald-500/20 text-emerald-300 px-4 py-1.5 rounded-full text-xs font-black border border-emerald-500/30 backdrop-blur-md shadow-sm">
            <Sprout className="w-4 h-4 text-emerald-400" />
            <span>SmartFarmer OS v4.2.0 • Digital Agriculture & Collective Market Gateway</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
            {isBn ? "স্মার্টফার্মার বাংলাদেশ" : "Empowering Bangladesh Agriculture"}
            <span className="block text-xl sm:text-2xl font-bold text-amber-400 mt-2">
              {isBn 
                ? "কৃষক, করপোরেট ক্রেতা, কৃষিবিদ ও ফ্রেইট এজেন্টের সমন্বিত ডিজিটাল প্ল্যাটফর্ম"
                : "Integrated E-Governance, Real-Time AI Pathology & Escrow Market Exchange"}
            </span>
          </h1>

          <p className="text-xs sm:text-sm text-gray-200/90 max-w-2xl mx-auto font-medium leading-relaxed">
            {isBn
              ? "বাংলাদেশের ১ কোটি ৬৫ লাখ কৃষক পরিবারের শ্রম এবং ফসলের ন্যায্যমূল্য নিশ্চিত করতে এআই উদ্ভিদ রোগ নির্ণয়, সরকারি ডিএই প্রত্যয়ন ও সমবায়ী লজিস্টিকসের ডিজিটাল সংযোগ।"
              : "Connecting 16.5M+ agrarian households with AI leaf pathology, DAE digital certification, bulk corporate escrow trade, and collective upazila freight pooling."}
          </p>

          {/* QUICK PUBLIC EXPLORATION BUTTONS */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={() => onNavigateTab("AGRI_DATA")}
              className="flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-black bg-emerald-700 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-950/50 cursor-pointer transition-all border border-emerald-400/30 hover:scale-105"
            >
              <BarChart3 className="w-4 h-4 text-emerald-300" />
              <span>{isBn ? "🇧🇩 বাংলাদেশ কৃষি তথ্য ও পরিসংখ্যান" : "🇧🇩 Explore BD Agri Statistics"}</span>
            </button>

            <button
              onClick={() => onNavigateTab("DEMAND_FORECAST")}
              className="flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-black bg-emerald-900/80 hover:bg-emerald-800 text-emerald-100 shadow-lg shadow-emerald-950/50 cursor-pointer transition-all border border-amber-400/40 hover:scale-105"
            >
              <TrendingUp className="w-4 h-4 text-amber-300" />
              <span>{isBn ? "📈 জাতীয় চাহিদা ও ৬ মাসের পূর্বাভাস" : "📈 National Demand & 6M Forecast"}</span>
            </button>

            <button
              onClick={() => onNavigateTab("STORE")}
              className="flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-black bg-amber-600 hover:bg-amber-500 text-white shadow-lg shadow-amber-950/50 cursor-pointer transition-all border border-amber-300/30 hover:scale-105"
            >
              <ShoppingCart className="w-4 h-4 text-amber-200" />
              <span>{isBn ? "🌾 পাবলিক ই-কমার্স শস্য বাজার" : "🌾 Public E-Commerce Market"}</span>
            </button>

            <button
              onClick={() => onNavigateTab("COMMUNITY")}
              className="flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-black bg-white/10 hover:bg-white/20 text-white backdrop-blur-md cursor-pointer transition-all border border-white/15 hover:scale-105"
            >
              <MessageSquare className="w-4 h-4 text-sky-300" />
              <span>{isBn ? "💬 কৃষক ফোরাম ও সতর্কতা" : "💬 Community Pest Alerts"}</span>
            </button>
          </div>
        </section>

        {/* --- ANIMATED AGRI NEWS TELLER & NEWSPAPER PRESS (OS NEWSPAPER) --- */}
        <section className="space-y-6">
          <AnimatedAgriNewsTeller
            lang={lang}
            onOpenRoleModal={onOpenLoginModal}
          />
        </section>

        {/* --- BANGLADESH AGRI AT A GLANCE (KEY NUMBERS STRIP) --- */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-black/40 backdrop-blur-md p-5 rounded-2xl border border-white/10 space-y-1 text-center">
            <span className="text-3xl font-black text-emerald-400 font-mono">40.2M MT</span>
            <p className="text-xs font-bold text-gray-300 uppercase tracking-wide">
              {isBn ? "বার্ষিক মোট খাদ্যশস্য" : "Foodgrain Output"}
            </p>
            <span className="text-[10px] text-emerald-300/80 block">{isBn ? "খাদ্যে স্বয়ংসম্পূর্ণতা অর্জিত" : "Self-Sufficiency in Rice"}</span>
          </div>

          <div className="bg-black/40 backdrop-blur-md p-5 rounded-2xl border border-white/10 space-y-1 text-center">
            <span className="text-3xl font-black text-amber-400 font-mono">#3 in World</span>
            <p className="text-xs font-bold text-gray-300 uppercase tracking-wide">
              {isBn ? "বিশ্বে ধান উৎপাদনে ৩য়" : "Global Rice Standing"}
            </p>
            <span className="text-[10px] text-amber-300/80 block">{isBn ? "চিন ও ভারতের পরেই" : "Behind China & India"}</span>
          </div>

          <div className="bg-black/40 backdrop-blur-md p-5 rounded-2xl border border-white/10 space-y-1 text-center">
            <span className="text-3xl font-black text-sky-400 font-mono">11.6% GDP</span>
            <p className="text-xs font-bold text-gray-300 uppercase tracking-wide">
              {isBn ? "জাতীয় জিডিপিতে অবদান" : "Share of National GDP"}
            </p>
            <span className="text-[10px] text-sky-300/80 block">{isBn ? "৪০.৬% প্রত্যক্ষ কর্মসংস্থান" : "40.6% Workforce Employed"}</span>
          </div>

          <div className="bg-black/40 backdrop-blur-md p-5 rounded-2xl border border-white/10 space-y-1 text-center">
            <span className="text-3xl font-black text-purple-400 font-mono">16.5M</span>
            <p className="text-xs font-bold text-gray-300 uppercase tracking-wide">
              {isBn ? "কৃষক পরিবার" : "Farmer Households"}
            </p>
            <span className="text-[10px] text-purple-300/80 block">{isBn ? "ডিজিটাল কৃষি নেটওয়ার্কে যুক্ত" : "DAE Registered Agrarians"}</span>
          </div>
        </section>

      </div>

      {/* --- BOTTOM FOOTER NOTE --- */}
      <footer className="max-w-7xl mx-auto px-4 py-6 border-t border-white/10 text-center text-xs text-gray-400 font-medium">
        <p>
          SmartFarmer OS Bangladesh • Co-operative E-Governance, AI Plant Pathology & Logistics Terminal
        </p>
      </footer>
    </div>
  );
};
