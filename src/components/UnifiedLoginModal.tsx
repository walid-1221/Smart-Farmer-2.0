import React, { useState, useEffect } from "react";
import {
  X,
  Sprout,
  MapPin,
  ArrowRight,
  Lock,
  CheckCircle2,
  CloudRain,
  KeyRound,
  Zap,
  Phone,
  AlertCircle,
  Globe,
  ArrowLeft,
} from "lucide-react";
import { User, LanguageMode } from "../types";
import farmerSowingRainImg from "../assets/images/farmer_sowing_rain_1786221231480.jpg";
import { RoleAvatar, AvatarRoleType } from "./RoleAvatar";

export interface UnifiedLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: User) => void;
  users: User[];
  lang: LanguageMode;
  defaultRole?: AvatarRoleType;
  onToggleLang?: () => void;
}

interface PersonaConfig {
  roleType: AvatarRoleType;
  titleEn: string;
  titleBn: string;
  subEn: string;
  subBn: string;
  ringClass: string;
  glowClass: string;
  badgeBg: string;
  badgeBorder: string;
  userId: number;
  name: string;
  nameBn: string;
  district: string;
  phone: string;
  pin: string;
  dutiesEn: string[];
  dutiesBn: string[];
}

export const UnifiedLoginModal: React.FC<UnifiedLoginModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
  users,
  lang,
  defaultRole = "PRODUCER",
  onToggleLang,
}) => {
  const [selectedRole, setSelectedRole] = useState<AvatarRoleType>(defaultRole);
  const [pin, setPin] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSelectedRole(defaultRole);
      setPin("");
      setErrorMsg("");
    }
  }, [isOpen, defaultRole]);

  if (!isOpen) return null;

  const isBn = lang === "BN";

  const personas: Record<AvatarRoleType, PersonaConfig> = {
    PRODUCER: {
      roleType: "PRODUCER",
      titleEn: "Producer (Farmer)",
      titleBn: "উৎপাদক / কৃষক",
      subEn: "Crop Producer & Harvest Owner",
      subBn: "শস্য উৎপাদক ও খামার মালিক",
      ringClass: "ring-emerald-400/70 border-emerald-400/50",
      glowClass: "bg-emerald-500/25",
      badgeBg: "bg-emerald-500/20 text-emerald-300",
      badgeBorder: "border-emerald-500/40",
      userId: 101,
      name: "Abul Hasan Miah",
      nameBn: "আবুল হাসান মিয়া",
      district: "Gabtali, Bogura",
      phone: "+880 1712-345678",
      pin: "1234",
      dutiesEn: [
        "Upload crop harvest batches & get instant barcode",
        "Talk to Gemini in Bangla & run AI leaf diagnostics",
        "Receive direct escrow payouts upon buyer delivery",
      ],
      dutiesBn: [
        "নতুন ফসলের বিবরণ যোগ ও ডিজিটাল কিউআর কোড তৈরি",
        "বাংলায় জেমিনির সাথে কথা বলে কৃষি পরামর্শ ও রোগ নির্ণয়",
        "ক্রেতার ডেলিভারি গ্রহণের পর সরাসরি এস্ক্রো পেমেন্ট লাভ",
      ],
    },
    BUYER: {
      roleType: "BUYER",
      titleEn: "Enterprise Buyer",
      titleBn: "ক্রেতা / ব্যবসায়ী",
      subEn: "Superstore & Wholesale Trader",
      subBn: "সুপারশপ ও পাইকারি বাণিজ্যিক ক্রেতা",
      ringClass: "ring-amber-400/70 border-amber-400/50",
      glowClass: "bg-amber-500/25",
      badgeBg: "bg-amber-500/20 text-amber-300",
      badgeBorder: "border-amber-500/40",
      userId: 201,
      name: "Sabbir Ahmed (Agora Superstores)",
      nameBn: "সাব্বির আহমেদ (আগোরা সুপারস্টোর)",
      district: "Gulshan, Dhaka",
      phone: "+880 1911-223344",
      pin: "2345",
      dutiesEn: [
        "Deposit escrow funds into sovereign smart contract",
        "Reserve verified harvest lots with quality guarantees",
        "Release milestone payments upon physical gate check",
      ],
      dutiesBn: [
        "স্মার্ট কন্ট্রাক্টে নিরাপদ এস্ক্রো আমানত জমা রাখা",
        "মানসম্পন্ন ফসলের লট অগ্রিম বুকিং ও বায়না প্রদান",
        "পণ্য বুঝে পাওয়ার পর সরাসরি ফান্ড রিলিজ অনুমোদন",
      ],
    },
    OFFICER: {
      roleType: "OFFICER",
      titleEn: "Agri Officer / Doctor",
      titleBn: "কৃষি কর্মকর্তা / চিকিৎসক",
      subEn: "Plant Pathologist & Quality Inspector",
      subBn: "উদ্ভিদ রোগতত্ত্ববিদ ও কৃষি সম্প্রসারণ বিশেষজ্ঞ",
      ringClass: "ring-sky-400/70 border-sky-400/50",
      glowClass: "bg-sky-500/25",
      badgeBg: "bg-sky-500/20 text-sky-300",
      badgeBorder: "border-sky-500/40",
      userId: 301,
      name: "Dr. Rafiqul Rahman (DAE Specialist)",
      nameBn: "ড. রফিকুল রহমান (কৃষি বিশেষজ্ঞ)",
      district: "DAE Rajshahi Regional Division",
      phone: "+880 1755-667788",
      pin: "3456",
      dutiesEn: [
        "Certify crop grading (Grade A/B/Export Standard)",
        "Diagnose plant ailments & issue formal prescriptions",
        "Approve bio-safety tickets & lab quality seals",
      ],
      dutiesBn: [
        "ফসলের মান গ্রেডিং (গ্রেড-এ, রপ্তানিযোগ্য মান) সনদ প্রদান",
        "কৃষকের আপলোড করা রোগের ক্লিনিকাল প্রেসক্রিপশন প্রদান",
        "বায়ো-সিকিউরিটি ও মান নিয়ন্ত্রণ সনদ অনুমোদন",
      ],
    },
    AGENT: {
      roleType: "AGENT",
      titleEn: "District Agent",
      titleBn: "জেলা লজিস্টিক এজেন্ট",
      subEn: "Supply Chain & Hub Coordinator",
      subBn: "সাপ্লাই চেইন ও জেলা পরিবহন সমন্বয়ক",
      ringClass: "ring-purple-400/70 border-purple-400/50",
      glowClass: "bg-purple-500/25",
      badgeBg: "bg-purple-500/20 text-purple-300",
      badgeBorder: "border-purple-500/40",
      userId: 401,
      name: "Agent Khorshed Alam",
      nameBn: "এজেন্ট খোরশেদ আলম",
      district: "Bogura Regional Grain Terminal",
      phone: "+880 1999-888777",
      pin: "4567",
      dutiesEn: [
        "Organize pooled cold storage & freight trucks",
        "Verify physical delivery milestones at district gates",
        "Onboard local rural farmers into exchange registry",
      ],
      dutiesBn: [
        "যৌথ পরিবহন ও কোল্ড স্টোরেজ লজিস্টিক পরিচালনা",
        "জেলা গেটে পণ্যের ওজন ও গুণমান নিশ্চিতকরণ",
        "নতুন কৃষক নিবন্ধন ও মার্কেটপ্লেসে যুক্তকরণ",
      ],
    },
  };

  const currentPersona = personas[selectedRole];

  const handleRoleChange = (role: AvatarRoleType) => {
    setSelectedRole(role);
    setPin("");
    setErrorMsg("");
  };

  const executeLogin = (enteredPin: string) => {
    const expectedPin = currentPersona.pin;

    if (enteredPin === expectedPin) {
      setIsLoading(true);
      setErrorMsg("");

      setTimeout(() => {
        const matched =
          users.find((u) => u.user_id === currentPersona.userId) ||
          ({
            user_id: currentPersona.userId,
            name: currentPersona.name,
            role:
              selectedRole === "PRODUCER"
                ? "FARMER"
                : selectedRole === "BUYER"
                ? "BUYER"
                : selectedRole === "OFFICER"
                ? "DOCTOR"
                : "AGENT",
            phone_number: currentPersona.phone,
            upazila_district: currentPersona.district,
            joined_date: "2024-01-10T10:00:00Z",
          } as User);

        setIsLoading(false);
        onLoginSuccess(matched);
        onClose();
      }, 280);
    } else {
      setErrorMsg(
        isBn
          ? `ভুল পিন কোড! সঠিক পিন: ${expectedPin}`
          : `Invalid PIN. Use default PIN ${expectedPin}`
      );
    }
  };

  const handleDirectOneClickLogin = () => {
    executeLogin(currentPersona.pin);
  };

  const handleKeypad = (num: string) => {
    setErrorMsg("");
    if (num === "CLEAR") {
      setPin("");
    } else if (num === "BACK") {
      setPin((prev) => prev.slice(0, -1));
    } else {
      if (pin.length < 4) {
        const next = pin + num;
        setPin(next);
        if (next.length === 4) {
          executeLogin(next);
        }
      }
    }
  };

  return (
    <div
      id="unified-login-page"
      className="min-h-screen w-full overflow-y-auto text-white font-sans bg-cover bg-center bg-no-repeat flex flex-col"
      style={{
        backgroundImage: `linear-gradient(to bottom, rgba(8, 18, 10, 0.84), rgba(10, 22, 12, 0.94)), url(${farmerSowingRainImg})`,
        backgroundAttachment: "fixed",
      }}
    >
      {/* Top Bar of Login Page */}
      <header className="border-b border-white/10 bg-black/50 backdrop-blur-md px-4 sm:px-6 py-3">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-tr from-amber-500 to-[#F97316] rounded-xl text-white shadow-md">
              <Sprout className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm sm:text-base font-black tracking-tight text-white">
                  {isBn ? "স্মার্টফার্মার • পোর্টাল লগইন" : "SmartFarmer OS • Role Login Portal"}
                </span>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 font-extrabold px-2 py-0.5 rounded-full">
                  4 ROLES
                </span>
              </div>
              <p className="text-[11px] text-gray-300 hidden sm:block">
                {isBn
                  ? "ভূমিকা পরিবর্তন করলে প্রোফাইল অবতার ও ড্যাশবোর্ড অ্যাক্সেস স্বয়ংক্রিয়ভাবে পরিবর্তিত হবে"
                  : "Select your role below — avatar and portal permissions adapt dynamically"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onToggleLang && (
              <button
                type="button"
                onClick={onToggleLang}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border border-emerald-400/30 rounded-xl text-xs font-extrabold cursor-pointer transition-all"
              >
                <Globe className="w-3.5 h-3.5 text-emerald-300" />
                <span>{lang === "EN" ? "বাংলা (BN)" : "English (EN)"}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-extrabold transition-colors cursor-pointer border border-white/15"
              title="Back to Home"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{isBn ? "হোম পেজ" : "Home"}</span>
              <X className="w-3.5 h-3.5 opacity-70 ml-0.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Centered Auth Card */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div
          className="relative w-full max-w-4xl rounded-3xl overflow-hidden shadow-2xl border border-white/15 bg-black/55 backdrop-blur-xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Role Glows */}
          <div
            className={`absolute -top-16 -left-16 w-72 h-72 rounded-full blur-3xl pointer-events-none transition-colors duration-500 ${currentPersona.glowClass}`}
          />
          <div className="absolute -bottom-16 -right-16 w-72 h-72 bg-[#F97316]/15 rounded-full blur-3xl pointer-events-none" />

          {/* STEP 1: 4 ROLE TABS WITH MINI 3D AVATARS */}
          <div className="p-5 sm:p-6 pb-3 relative z-10 border-b border-white/10">
            <p className="text-[11px] font-extrabold text-amber-300 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5" />
              <span>
                {isBn
                  ? "ধাপ ১: আপনার কৃষি ভূমিকা নির্বাচন করুন:"
                  : "Step 1: Choose Your Agricultural Role:"}
              </span>
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {(["PRODUCER", "BUYER", "OFFICER", "AGENT"] as AvatarRoleType[]).map((r) => {
                const p = personas[r];
                const isSelected = selectedRole === r;
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => handleRoleChange(r)}
                    className={`p-2.5 rounded-2xl flex items-center gap-2.5 text-left border transition-all cursor-pointer ${
                      isSelected
                        ? "bg-white/15 border-amber-400 shadow-lg scale-[1.02] text-white"
                        : "bg-black/35 hover:bg-white/10 border-white/10 text-gray-300 hover:text-white"
                    }`}
                  >
                    <RoleAvatar
                      role={r}
                      size="sm"
                      className={isSelected ? "ring-2 ring-amber-400" : "opacity-85"}
                    />
                    <div className="min-w-0 flex-1">
                      <span
                        className={`inline-block text-[9px] font-black uppercase px-1.5 py-0.5 rounded-full mb-0.5 ${
                          isSelected ? "bg-amber-400 text-gray-950" : "bg-white/10 text-gray-300"
                        }`}
                      >
                        {r}
                      </span>
                      <h3 className="text-xs font-black truncate">{isBn ? p.titleBn : p.titleEn}</h3>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* STEP 2: DYNAMIC AVATAR SHOWCASE + PIN KEYPAD */}
          <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 relative z-10 items-stretch">
            {/* LEFT: Dynamic 3D Clay Role Avatar & Profile Details (7 cols) */}
            <div className="lg:col-span-7 bg-black/45 rounded-2xl p-5 border border-white/10 flex flex-col justify-between gap-5">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
                {/* Large Dynamic Role Avatar */}
                <div key={selectedRole} className="relative shrink-0 animate-fade-in-up">
                  <div
                    className={`p-1.5 rounded-3xl border-2 ring-4 shadow-2xl transition-all duration-300 ${currentPersona.ringClass}`}
                  >
                    <RoleAvatar role={selectedRole} size="xl" />
                  </div>
                  <span
                    className={`absolute -bottom-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-black uppercase tracking-wider px-3 py-0.5 rounded-full border shadow-md backdrop-blur-md ${currentPersona.badgeBg} ${currentPersona.badgeBorder}`}
                  >
                    {selectedRole} AVATAR
                  </span>
                </div>

                {/* Role Identity Info */}
                <div className="space-y-2.5 flex-1 text-center sm:text-left pt-1">
                  <span
                    className={`inline-block text-[10px] font-black uppercase px-2.5 py-1 rounded-full border ${currentPersona.badgeBg} ${currentPersona.badgeBorder}`}
                  >
                    {isBn ? currentPersona.subBn : currentPersona.subEn}
                  </span>

                  <div>
                    <h4 className="text-xl font-black text-white leading-snug">
                      {isBn ? currentPersona.nameBn : currentPersona.name}
                    </h4>
                    <p className="text-xs text-sky-200 flex items-center justify-center sm:justify-start gap-1 mt-1 font-medium">
                      <MapPin className="w-3.5 h-3.5 text-red-400 shrink-0" />
                      <span>{currentPersona.district}</span>
                    </p>
                    <p className="text-xs text-gray-300 flex items-center justify-center sm:justify-start gap-1.5 mt-0.5 font-mono">
                      <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>{currentPersona.phone}</span>
                    </p>
                  </div>

                  <ul className="space-y-1.5 text-xs text-gray-200 border-t border-white/10 pt-2.5 text-left">
                    {(isBn ? currentPersona.dutiesBn : currentPersona.dutiesEn).map((duty, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{duty}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* 1-Click Direct Sign-In */}
              <div className="border-t border-white/10 pt-3.5 space-y-2">
                <div className="flex items-center justify-between text-xs text-gray-400">
                  <span>{isBn ? "পূর্বনির্ধারিত পাসকোড:" : "Pre-assigned Security Key:"}</span>
                  <span className="font-mono text-amber-300 font-bold bg-amber-400/10 px-2.5 py-0.5 rounded-lg border border-amber-400/20">
                    PIN: {currentPersona.pin}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleDirectOneClickLogin}
                  disabled={isLoading}
                  className="w-full py-3 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white font-black text-xs rounded-xl shadow-lg flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95 disabled:opacity-50"
                >
                  <Zap className="w-4 h-4 text-amber-300" />
                  <span>
                    {isLoading
                      ? isBn
                        ? "প্রবেশ করা হচ্ছে..."
                        : "Authenticating..."
                      : isBn
                      ? `⚡ এক ক্লিকে সরাসরি প্রবেশ (${currentPersona.titleBn})`
                      : `⚡ 1-Click Direct Login as ${currentPersona.titleEn}`}
                  </span>
                </button>
              </div>
            </div>

            {/* RIGHT: Passcode Keypad Authentication Terminal (5 cols) */}
            <div className="lg:col-span-5 bg-black/55 rounded-2xl p-5 border border-white/10 flex flex-col justify-between gap-4">
              <div className="space-y-3 text-center">
                <div className="flex items-center justify-center gap-1.5 text-xs text-gray-200 font-bold">
                  <Lock className="w-3.5 h-3.5 text-amber-400" />
                  <span>{isBn ? "৪-সংখ্যার পিন প্রবেশ করান" : "Enter 4-Digit Security PIN"}</span>
                </div>

                {/* PIN circles indicator */}
                <div className="flex items-center justify-center gap-3 py-1.5">
                  {[0, 1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className={`w-3.5 h-3.5 rounded-full border-2 transition-all ${
                        pin.length > i
                          ? "bg-amber-400 border-amber-300 shadow-md scale-110"
                          : "border-white/30 bg-white/5"
                      }`}
                    />
                  ))}
                </div>

                {errorMsg && (
                  <p className="text-[11px] text-rose-400 font-bold flex items-center justify-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{errorMsg}</span>
                  </p>
                )}
              </div>

              {/* Numeric Keypad Grid */}
              <div className="grid grid-cols-3 gap-2">
                {["1", "2", "3", "4", "5", "6", "7", "8", "9", "CLEAR", "0", "BACK"].map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleKeypad(key)}
                    className={`py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer active:scale-90 ${
                      key === "CLEAR"
                        ? "bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 border border-rose-500/30"
                        : key === "BACK"
                        ? "bg-gray-700/50 text-gray-300 hover:bg-gray-700 border border-white/10"
                        : "bg-white/10 hover:bg-white/20 text-white border border-white/10"
                    }`}
                  >
                    {key === "BACK" ? "⌫" : key === "CLEAR" ? "C" : key}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => executeLogin(pin)}
                disabled={pin.length !== 4 || isLoading}
                className="w-full py-3 bg-amber-500 hover:bg-amber-600 disabled:opacity-40 text-gray-950 font-black text-xs rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow"
              >
                <span>{isBn ? "যাচাই ও প্রবেশ" : "Verify & Sign In"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* BOTTOM FOOTER INFO */}
          <div className="px-6 py-3.5 bg-black/65 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between text-[11px] text-gray-400 gap-2">
            <span className="flex items-center gap-1.5">
              <CloudRain className="w-3.5 h-3.5 text-sky-400" />
              <span>
                {isBn
                  ? "বাংলাদেশ মনসুন কৃষি ও ফসল সুরক্ষা নেটওয়ার্ক"
                  : "Bangladesh Monsoon Agro & Crop Network"}
              </span>
            </span>
            <span className="font-mono text-emerald-300">
              TLS 1.3 • AES-256 Encrypted Session
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
