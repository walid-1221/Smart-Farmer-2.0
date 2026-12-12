import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { LanguageMode, FarmerProfile } from '../types';
import {
  CloudSun,
  Thermometer,
  Droplets,
  Wind,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  Sparkles,
  MapPin,
  Search,
  ExternalLink,
  ShieldAlert,
  Clock,
  RefreshCw,
  Umbrella,
  Sun,
  CloudRain,
  CloudDrizzle,
  CloudLightning,
  CloudFog,
  Cloud,
  Snowflake,
  KeyRound
} from 'lucide-react';

interface RegionalClimateForecastProps {
  farmerProfile?: FarmerProfile;
  defaultDistrict?: string;
  farmerName?: string;
  lang: LanguageMode;
  triggerNotificationToast: (msg: string) => void;
  addLog: (msg: string) => void;
}

interface ActiveWarning {
  type: 'HEAVY_MONSOON' | 'HIGH_HEAT' | 'FROST_COLD' | 'HIGH_HUMIDITY_BLIGHT' | 'CYCLONE_WIND';
  severity: 'Alert' | 'Warning' | 'Watch';
  title: string;
  description: string;
  affectedHarvestImpact: string;
  mitigationAdvice: string;
  isOfficialAlert?: boolean;
  sourceEvent?: string;
}

interface DailyForecastItem {
  dayName: string;
  dateStr: string;
  isoDate?: string;
  tempMax: number;
  tempMin: number;
  avgTemp?: number;
  condition: string;
  conditionIcon?: string;
  rainfallMm: number;
  rainChancePct?: number;
  humidityPct: number;
  humidityMaxPct?: number;
  windSpeedKmh: number;
  uvIndex?: number;
  sunrise?: string;
  sunset?: string;
  harvestSuitability: 'EXCELLENT' | 'FAIR' | 'RISKY' | 'DO_NOT_HARVEST';
  riskNote: string;
}

interface CurrentWeather {
  tempC: number;
  feelsLikeC: number;
  conditionText: string;
  conditionIcon: string;
  humidity: number;
  windKph: number;
  windDir: string;
  precipMm: number;
  cloud: number;
  uv: number;
  lastUpdated: string;
}

interface WeatherLocation {
  name: string;
  region: string;
  country: string;
  localtime: string;
}

interface ForecastData {
  district: string;
  updatedTime: string;
  headline: string;
  riskLevel: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
  recommendedHarvestWindow: string;
  activeWarnings: ActiveWarning[];
  sevenDayForecast: DailyForecastItem[];
}

interface GroundingSource {
  title: string;
  uri: string;
}

const PRESET_LOCATIONS = [
  'Gazipur',
  'Dhaka',
  'Bogura',
  'Sylhet',
  'Rajshahi',
  'Rangpur',
  'Khulna',
  'Moulvibazar',
  'Mymensingh',
  'Barisal',
  'Jessore',
  'Chittagong',
  'London',
];

export const RegionalClimateForecast: React.FC<RegionalClimateForecastProps> = ({
  farmerProfile,
  defaultDistrict = 'Gazipur',
  lang,
  triggerNotificationToast,
  addLog,
}) => {
  const initialQuery = (defaultDistrict || 'Gazipur').split(',')[0].trim() || 'Gazipur';
  const [selectedLocation, setSelectedLocation] = useState<string>(initialQuery);
  const [searchInput, setSearchInput] = useState<string>(initialQuery);
  const [forecastDaysCount, setForecastDaysCount] = useState<number>(3);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [needsKeyConfig, setNeedsKeyConfig] = useState<boolean>(false);
  const [forecast, setForecast] = useState<ForecastData | null>(null);
  const [currentWeather, setCurrentWeather] = useState<CurrentWeather | null>(null);
  const [locationMeta, setLocationMeta] = useState<WeatherLocation | null>(null);
  const [rawAlertsCount, setRawAlertsCount] = useState<number>(0);
  const [weatherApiConfigured, setWeatherApiConfigured] = useState<boolean>(false);
  const [groundingSources, setGroundingSources] = useState<GroundingSource[]>([]);
  const [selectedHarvestDayIndex, setSelectedHarvestDayIndex] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<'FORECAST' | 'HARVEST_IMPACT'>('FORECAST');
  const [iconErrorMap, setIconErrorMap] = useState<Record<string, boolean>>({});

  const primaryCrop = farmerProfile?.primary_crops?.[0] || 'Boro Rice';

  const renderConditionIcon = (conditionText: string, sizeClass = 'w-9 h-9') => {
    const lower = (conditionText || '').toLowerCase();
    if (lower.includes('thunder') || lower.includes('storm')) {
      return <CloudLightning className={`${sizeClass} text-amber-400`} />;
    }
    if (lower.includes('snow')) {
      return <Snowflake className={`${sizeClass} text-sky-300`} />;
    }
    if (lower.includes('drizzle')) {
      return <CloudDrizzle className={`${sizeClass} text-sky-400`} />;
    }
    if (lower.includes('rain') || lower.includes('shower')) {
      return <CloudRain className={`${sizeClass} text-sky-500`} />;
    }
    if (lower.includes('fog') || lower.includes('mist') || lower.includes('haze')) {
      return <CloudFog className={`${sizeClass} text-slate-300`} />;
    }
    if (lower.includes('overcast')) {
      return <Cloud className={`${sizeClass} text-slate-300`} />;
    }
    if (lower.includes('partly') || lower.includes('cloud')) {
      return <CloudSun className={`${sizeClass} text-amber-400`} />;
    }
    return <Sun className={`${sizeClass} text-amber-300`} />;
  };

  const fetchClimateForecast = async (locationName: string, days: number) => {
    const cleanQuery = locationName.trim();
    if (!cleanQuery) return;

    setLoading(true);
    setErrorMsg(null);
    setNeedsKeyConfig(false);

    try {
      const response = await fetch('/api/climate-forecast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          district: cleanQuery,
          days,
          cropName: primaryCrop,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setNeedsKeyConfig(!!data?.needsConfiguration);
        throw new Error(data?.error || 'Failed to fetch live weather forecast');
      }

      setForecast(data.forecast);
      setCurrentWeather(data.current || null);
      setLocationMeta(data.location || null);
      setRawAlertsCount(Number(data.rawAlertsCount ?? 0));
      setWeatherApiConfigured(Boolean(data.weatherApiConfigured));
      setGroundingSources(data.groundingSources || []);
      setIconErrorMap({});
      setSelectedHarvestDayIndex((prev) => {
        const len = data.forecast?.sevenDayForecast?.length || 1;
        return prev < len ? prev : 0;
      });
    } catch (err: any) {
      setForecast(null);
      setCurrentWeather(null);
      setLocationMeta(null);
      setErrorMsg(err?.message || 'Unable to load live weather forecast.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClimateForecast(selectedLocation, forecastDaysCount);
  }, [selectedLocation, forecastDaysCount]);

  const handlePresetChange = (loc: string) => {
    setSelectedLocation(loc);
    setSearchInput(loc);
    addLog(`Fetched live WeatherAPI forecast for ${loc}`);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = searchInput.trim();
    if (!cleaned) return;
    setSelectedLocation(cleaned);
    addLog(`Searched live WeatherAPI forecast for ${cleaned}`);
  };

  const forecastDays = forecast?.sevenDayForecast || [];
  const selectedHarvestDay = forecastDays[selectedHarvestDayIndex] || forecastDays[0];

  const getGridColsClass = (count: number) => {
    if (count <= 1) return 'grid-cols-1';
    if (count === 2) return 'grid-cols-1 sm:grid-cols-2';
    if (count === 3) return 'grid-cols-1 sm:grid-cols-3';
    if (count <= 5) return 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5';
    return 'grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7';
  };

  const getRiskLevelBadge = (level?: string) => {
    switch (level) {
      case 'CRITICAL':
        return 'bg-red-600 text-white border-red-700';
      case 'HIGH':
        return 'bg-orange-500 text-white border-orange-600';
      case 'MODERATE':
        return 'bg-amber-500 text-white border-amber-600';
      default:
        return 'bg-emerald-600 text-white border-emerald-700';
    }
  };

  const getSuitabilityBadge = (suitability: string) => {
    switch (suitability) {
      case 'EXCELLENT':
        return { bg: 'bg-emerald-100 text-emerald-800 border-emerald-200', icon: '🟢', text: lang === 'BN' ? 'চমৎকার উপযোগী' : 'Optimal Harvest' };
      case 'FAIR':
        return { bg: 'bg-amber-100 text-amber-800 border-amber-200', icon: '🟡', text: lang === 'BN' ? 'মোটামুটি উপযোগী' : 'Fair Conditions' };
      case 'RISKY':
        return { bg: 'bg-orange-100 text-orange-800 border-orange-200', icon: '🟠', text: lang === 'BN' ? 'ঝুঁকিপূর্ণ' : 'Risky / Delay' };
      case 'DO_NOT_HARVEST':
        return { bg: 'bg-red-100 text-red-800 border-red-200', icon: '🔴', text: lang === 'BN' ? 'কাটা নিষেধ' : 'DO NOT HARVEST' };
      default:
        return { bg: 'bg-gray-100 text-gray-800 border-gray-200', icon: '⚪', text: suitability };
    }
  };

  const getWarningStyle = (type: string) => {
    switch (type) {
      case 'HEAVY_MONSOON':
        return { bg: 'bg-blue-50 border-blue-200 text-blue-900', icon: Umbrella, badgeBg: 'bg-blue-600 text-white' };
      case 'HIGH_HEAT':
        return { bg: 'bg-amber-50 border-amber-200 text-amber-900', icon: Thermometer, badgeBg: 'bg-amber-600 text-white' };
      case 'FROST_COLD':
        return { bg: 'bg-sky-50 border-sky-200 text-sky-900', icon: Wind, badgeBg: 'bg-sky-600 text-white' };
      case 'HIGH_HUMIDITY_BLIGHT':
        return { bg: 'bg-purple-50 border-purple-200 text-purple-900', icon: Droplets, badgeBg: 'bg-purple-600 text-white' };
      case 'CYCLONE_WIND':
        return { bg: 'bg-rose-50 border-rose-200 text-rose-900', icon: Wind, badgeBg: 'bg-rose-600 text-white' };
      default:
        return { bg: 'bg-gray-50 border-gray-200 text-gray-900', icon: AlertTriangle, badgeBg: 'bg-gray-600 text-white' };
    }
  };

  const handleSaveClimateAdvisory = () => {
    if (!forecast) return;
    const msg = `Live Weather Advisory saved for ${forecast.district}: Harvest Window ${forecast.recommendedHarvestWindow}. Alerts/Risks: ${forecast.activeWarnings.length}.`;
    addLog(msg);
    triggerNotificationToast(
      lang === 'BN'
        ? `✅ ${forecast.district}-এর লাইভ আবহাওয়া পূর্বাভাস ও ফসল কর্তন সতর্কতা সংরক্ষিত হয়েছে!`
        : `✅ Live Weather Forecast & Harvest Advisory saved for ${forecast.district}!`
    );
  };

  return (
    <div className="bg-white rounded-3xl border border-[#1A2A1A]/10 p-6 md:p-8 shadow-sm space-y-6 font-sans animate-fade-in-up">

      {/* HEADER BAR */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 border-b border-gray-100 pb-5">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 bg-sky-50 text-sky-800 px-3 py-1 rounded-full text-xs font-extrabold border border-sky-200">
            <CloudSun className="w-4 h-4 text-sky-600" />
            <span>{lang === 'BN' ? 'লাইভ ওয়েদারএপিআই আবহাওয়া ইঞ্জিন' : 'Live WeatherAPI Forecast & Alerts'}</span>
            <span className="bg-emerald-600 text-white text-[9px] px-1.5 py-0.5 rounded-full font-mono uppercase font-black">
              {lang === 'BN' ? 'লাইভ' : 'Real-Time'}
            </span>
          </div>
          <h3 className="text-xl md:text-2xl font-black text-[#1A2A1A] tracking-tight flex items-center gap-2">
            <span>{lang === 'BN' ? '⛈️ আঞ্চলিক আবহাওয়া পূর্বাভাস ও ফসল কর্তন সতর্কতা' : 'Regional Live Weather & Harvest Advisories'}</span>
          </h3>
          <p className="text-xs text-gray-500 font-medium">
            {lang === 'BN'
              ? `${locationMeta?.name || selectedLocation} এলাকার রিয়েল-টাইম তাপমাত্রা, বৃষ্টিপাত, আর্দ্রতা, সতর্কতা সংকেত ও আগামী ${forecastDays.length || forecastDaysCount} দিনের পূর্বাভাস।`
              : `Real-time weather conditions, official alerts, and ${forecastDays.length || forecastDaysCount}-day harvest suitability forecast for ${locationMeta?.name || selectedLocation}.`}
          </p>
        </div>

        {/* Location Search, Preset Dropdown, Days & Refresh */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <form onSubmit={handleSearchSubmit} className="flex items-center bg-gray-50 border border-gray-300 rounded-2xl px-3 py-1.5 gap-1.5">
            <Search className="w-3.5 h-3.5 text-gray-500 shrink-0" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={lang === 'BN' ? 'শহর/জেলা খুঁজুন...' : 'City or district (e.g. London)...'}
              className="bg-transparent text-xs font-bold text-gray-800 focus:outline-none w-36 sm:w-44"
            />
            <button
              type="submit"
              disabled={loading}
              className="px-2.5 py-1 bg-[#2D4F1E] hover:bg-[#1e3714] text-white text-[11px] font-black rounded-xl transition-colors cursor-pointer"
            >
              {lang === 'BN' ? 'খুঁজুন' : 'Go'}
            </button>
          </form>

          <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-300 rounded-2xl px-3 py-2 text-xs font-bold">
            <MapPin className="w-4 h-4 text-[#2D4F1E]" />
            <select
              value={PRESET_LOCATIONS.includes(selectedLocation) ? selectedLocation : ''}
              onChange={(e) => e.target.value && handlePresetChange(e.target.value)}
              className="bg-transparent font-black text-gray-800 focus:outline-none cursor-pointer"
            >
              {!PRESET_LOCATIONS.includes(selectedLocation) && (
                <option value="">📍 {selectedLocation}</option>
              )}
              {PRESET_LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  📍 {loc}
                </option>
              ))}
            </select>
          </div>

          <select
            value={forecastDaysCount}
            onChange={(e) => setForecastDaysCount(Number(e.target.value))}
            className="bg-gray-50 border border-gray-300 rounded-2xl px-3 py-2 text-xs font-black text-gray-800 focus:outline-none cursor-pointer"
            aria-label="Forecast Days"
          >
            <option value={3}>{lang === 'BN' ? '৩ দিন' : '3 Days'}</option>
            <option value={5}>{lang === 'BN' ? '৫ দিন' : '5 Days'}</option>
            <option value={7}>{lang === 'BN' ? '৭ দিন' : '7 Days'}</option>
          </select>

          <button
            onClick={() => fetchClimateForecast(selectedLocation, forecastDaysCount)}
            disabled={loading}
            className="p-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-2xl transition-all cursor-pointer border border-gray-200"
            title={lang === 'BN' ? 'রিফ্রেশ করুন' : 'Refresh Live Weather'}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#2D4F1E]' : ''}`} />
          </button>
        </div>
      </div>

      {/* LOADING STATE */}
      {loading ? (
        <div className="py-12 text-center space-y-3 bg-gray-50 rounded-2xl border border-gray-100">
          <RefreshCw className="w-8 h-8 text-[#2D4F1E] animate-spin mx-auto" />
          <p className="text-xs font-bold text-gray-600">
            {lang === 'BN'
              ? `${selectedLocation}-এর লাইভ আবহাওয়া ও পূর্বাভাস লোড করা হচ্ছে...`
              : `Fetching live WeatherAPI data & alerts for ${selectedLocation}...`}
          </p>
        </div>
      ) : errorMsg ? (
        <div className="p-6 rounded-2xl border border-amber-200 bg-amber-50 text-amber-950 space-y-3">
          <div className="flex items-start gap-3">
            {needsKeyConfig ? (
              <KeyRound className="w-6 h-6 text-amber-700 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-6 h-6 text-amber-700 shrink-0 mt-0.5" />
            )}
            <div className="space-y-1 flex-1">
              <h4 className="font-black text-sm">
                {needsKeyConfig
                  ? (lang === 'BN' ? 'সার্ভারে WeatherAPI কী কনফিগার করা নেই' : 'WeatherAPI Key Configuration Needed')
                  : (lang === 'BN' ? 'লাইভ আবহাওয়া ডেটা আনা যায়নি' : 'Unable to Load Live Weather Data')}
              </h4>
              <p className="text-xs text-amber-900 font-medium">{errorMsg}</p>
              {needsKeyConfig && (
                <p className="text-xs text-amber-800">
                  {lang === 'BN'
                    ? 'অনুগ্রহ করে AI Studio Settings → Secrets প্যানেলে WEATHER_API_KEY যোগ করুন।'
                    : 'Please add WEATHER_API_KEY in AI Studio Settings → Secrets (or .env) and retry.'}
                </p>
              )}
            </div>
            <button
              onClick={() => fetchClimateForecast(selectedLocation, forecastDaysCount)}
              className="px-3.5 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-black rounded-xl transition-colors cursor-pointer shrink-0"
            >
              {lang === 'BN' ? 'আবার চেষ্টা করুন' : 'Retry'}
            </button>
          </div>
        </div>
      ) : forecast ? (
        <div className="space-y-6">

          {/* TOP LIVE WEATHER + SUMMARY BANNER */}
          <div className="bg-gradient-to-r from-slate-900 via-[#1A2A1A] to-[#2D4F1E] text-white p-6 rounded-3xl shadow-md space-y-5 relative overflow-hidden">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider border shadow-sm ${getRiskLevelBadge(forecast.riskLevel)}`}>
                  ⚠️ {lang === 'BN' ? 'ঝুঁকির স্তর:' : 'Risk Level:'} {forecast.riskLevel}
                </span>
                <span className="text-xs text-gray-300 font-mono flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-sky-400" />
                  {forecast.updatedTime}
                </span>
                {locationMeta?.localtime && (
                  <span className="text-[11px] bg-white/10 text-sky-200 px-2.5 py-0.5 rounded-full font-mono">
                    🕒 {lang === 'BN' ? 'স্থানীয় সময়:' : 'Local:'} {locationMeta.localtime}
                  </span>
                )}
              </div>

              <div className="bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-3.5 py-1.5 rounded-2xl text-xs font-black flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
                <span>
                  {lang === 'BN' ? 'সর্বোত্তম ফসল কর্তন:' : 'Best Harvest Window:'}{' '}
                  <strong>{forecast.recommendedHarvestWindow}</strong>
                </span>
              </div>
            </div>

            {/* Current Conditions Live Strip + Headline */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
              {currentWeather && (
                <div className="lg:col-span-5 bg-white/10 border border-white/15 rounded-2xl p-4 flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center shrink-0">
                    {currentWeather.conditionIcon && !iconErrorMap['current'] ? (
                      <img
                        src={currentWeather.conditionIcon}
                        alt={currentWeather.conditionText}
                        referrerPolicy="no-referrer"
                        onError={() => setIconErrorMap((prev) => ({ ...prev, current: true }))}
                        className="w-14 h-14 object-contain"
                      />
                    ) : (
                      renderConditionIcon(currentWeather.conditionText, 'w-9 h-9')
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider truncate">
                      {locationMeta ? `${locationMeta.name}${locationMeta.region ? `, ${locationMeta.region}` : ''}, ${locationMeta.country}` : forecast.district}
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-black text-white">{currentWeather.tempC}°C</span>
                      <span className="text-xs text-gray-300 font-semibold">
                        ({lang === 'BN' ? 'অনুভূত' : 'Feels'} {currentWeather.feelsLikeC}°C)
                      </span>
                    </div>
                    <div className="text-xs font-bold text-sky-200 truncate">
                      {currentWeather.conditionText}
                    </div>
                  </div>
                </div>
              )}

              <div className={currentWeather ? 'lg:col-span-7 space-y-2' : 'lg:col-span-12 space-y-2'}>
                <h4 className="text-base md:text-lg font-extrabold text-white leading-snug">
                  {forecast.headline}
                </h4>
                {currentWeather && (
                  <div className="flex flex-wrap gap-2 text-[11px] font-bold text-gray-200">
                    <span className="bg-white/10 px-2.5 py-1 rounded-xl">
                      💧 {lang === 'BN' ? 'আর্দ্রতা:' : 'Humidity:'} {currentWeather.humidity}%
                    </span>
                    <span className="bg-white/10 px-2.5 py-1 rounded-xl">
                      💨 {lang === 'BN' ? 'বাতাস:' : 'Wind:'} {currentWeather.windKph} km/h {currentWeather.windDir}
                    </span>
                    <span className="bg-white/10 px-2.5 py-1 rounded-xl">
                      🌧️ {lang === 'BN' ? 'বৃষ্টিপাত:' : 'Precip:'} {currentWeather.precipMm} mm
                    </span>
                    <span className="bg-white/10 px-2.5 py-1 rounded-xl">
                      ☀️ UV: {currentWeather.uv}
                    </span>
                    <span className="bg-white/10 px-2.5 py-1 rounded-xl">
                      ☁️ {lang === 'BN' ? 'মেঘ:' : 'Cloud:'} {currentWeather.cloud}%
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Multi-Day Aggregate Stats Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1 text-xs">
              <div className="bg-white/10 p-3 rounded-2xl border border-white/10">
                <span className="text-[10px] text-gray-300 uppercase font-bold block">
                  {lang === 'BN' ? 'সর্বোচ্চ তাপমাত্রা' : 'Forecast Peak Temp'}
                </span>
                <span className="text-lg font-black text-amber-300">
                  {forecastDays.length > 0 ? Math.max(...forecastDays.map((d) => d.tempMax)) : currentWeather?.tempC ?? 0}°C
                </span>
              </div>

              <div className="bg-white/10 p-3 rounded-2xl border border-white/10">
                <span className="text-[10px] text-gray-300 uppercase font-bold block">
                  {lang === 'BN' ? `${forecastDays.length} দিনের মোট বৃষ্টি` : `${forecastDays.length}-Day Total Rain`}
                </span>
                <span className="text-lg font-black text-sky-300">
                  {forecastDays.reduce((acc, curr) => acc + curr.rainfallMm, 0).toFixed(1)} mm
                </span>
              </div>

              <div className="bg-white/10 p-3 rounded-2xl border border-white/10">
                <span className="text-[10px] text-gray-300 uppercase font-bold block">
                  {lang === 'BN' ? 'সর্বোচ্চ আর্দ্রতা' : 'Peak Humidity'}
                </span>
                <span className="text-lg font-black text-purple-300">
                  {Math.max(
                    currentWeather?.humidity ?? 0,
                    ...(forecastDays.length > 0 ? forecastDays.map((d) => d.humidityMaxPct ?? d.humidityPct) : [0])
                  )}%
                </span>
              </div>

              <div className="bg-white/10 p-3 rounded-2xl border border-white/10">
                <span className="text-[10px] text-gray-300 uppercase font-bold block">
                  {lang === 'BN' ? 'সতর্কতা ও সংকেত' : 'Alerts & Advisories'}
                </span>
                <span className="text-lg font-black text-rose-300">
                  {rawAlertsCount > 0
                    ? `${rawAlertsCount} ${lang === 'BN' ? 'টি অফিসিয়াল' : 'Official'}`
                    : `${forecast.activeWarnings.length} ${lang === 'BN' ? 'টি পরামর্শ' : 'Advisories'}`}
                </span>
              </div>
            </div>
          </div>

          {/* OFFICIAL WEATHERAPI ALERTS STATUS & AGRONOMIC WARNING CARDS */}
          {forecast.activeWarnings.length > 0 ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h4 className="text-sm font-extrabold text-[#1A2A1A] flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-rose-600" />
                  <span>
                    {lang === 'BN'
                      ? 'সক্রিয় আবহাওয়া সংকেত ও ফসল কর্তনের প্রভাব:'
                      : 'Active Weather Alerts & Harvest Impact Advisories:'}
                  </span>
                </h4>
                {rawAlertsCount === 0 && (
                  <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                    ✅ {weatherApiConfigured
                      ? (lang === 'BN' ? 'WeatherAPI: কোনো জরুরি সরকারি সংকেত নেই' : 'WeatherAPI: 0 Severe Official Alerts Active')
                      : (lang === 'BN' ? 'লাইভ মেটিও ফিড: কোনো চরম দুর্যোগ সংকেত নেই' : 'Live Meteorological Feed: Normal Seasonal Conditions')}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {forecast.activeWarnings.map((warn, index) => {
                  const style = getWarningStyle(warn.type);
                  const IconComp = style.icon;
                  return (
                    <div
                      key={index}
                      className={`p-5 rounded-2xl border ${style.bg} space-y-3 transition-all hover:shadow-md animate-fade-in-up`}
                      style={{ animationDelay: `${(index + 1) * 80}ms` }}
                    >
                      <div className="flex items-center justify-between gap-2 border-b border-black/5 pb-2">
                        <div className="flex items-center gap-2">
                          <div className={`p-2 rounded-xl ${style.badgeBg} text-white shrink-0`}>
                            <IconComp className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="font-extrabold text-sm block">{warn.title}</span>
                            {warn.isOfficialAlert && (
                              <span className="text-[10px] font-black uppercase text-rose-700">
                                📡 {lang === 'BN' ? 'অফিসিয়াল ওয়েদারএপিআই সতর্কতা' : 'Official WeatherAPI Alert'}
                              </span>
                            )}
                          </div>
                        </div>
                        <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider shrink-0 ${style.badgeBg}`}>
                          {warn.severity}
                        </span>
                      </div>

                      <p className="text-xs text-gray-700 font-medium leading-relaxed">
                        {warn.description}
                      </p>

                      <div className="bg-white/80 p-3 rounded-xl border border-black/5 space-y-1 text-xs">
                        <div className="text-rose-700 font-black flex items-center gap-1 text-[11px]">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>{lang === 'BN' ? 'ফসল কর্তনের প্রভাব:' : 'Harvest Date Impact:'}</span>
                        </div>
                        <p className="text-gray-800 font-bold text-[11px] leading-snug">
                          {warn.affectedHarvestImpact}
                        </p>
                      </div>

                      <div className="bg-emerald-900/10 p-3 rounded-xl border border-emerald-800/10 space-y-1 text-xs">
                        <div className="text-emerald-900 font-black flex items-center gap-1 text-[11px]">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                          <span>{lang === 'BN' ? 'করণীয় পদক্ষেপ:' : 'Agronomic Mitigation Action:'}</span>
                        </div>
                        <p className="text-emerald-900 font-semibold text-[11px] leading-snug">
                          {warn.mitigationAdvice}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center gap-3 text-xs text-emerald-900 font-bold">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>
                {weatherApiConfigured
                  ? (lang === 'BN'
                    ? `✅ ${forecast.district}-এ এই মুহূর্তে WeatherAPI-তে কোনো জরুরি দুর্যোগ সতর্কতা নেই।`
                    : `✅ WeatherAPI Live Check: No severe official alerts or extreme agricultural weather hazards active for ${forecast.district}.`)
                  : (lang === 'BN'
                    ? `✅ লাইভ আবহাওয়া বিশ্লেষণ: ${forecast.district}-এ এই মুহূর্তে কোনো চরম আবহাওয়াজনিত কৃষি ঝুঁকি নেই।`
                    : `✅ Live Meteorological Forecast: No extreme agricultural weather hazards active for ${forecast.district}.`)}
              </span>
            </div>
          )}

          {/* MULTI-DAY FORECAST & HARVEST SUITABILITY TIMELINE */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h4 className="text-sm font-extrabold text-[#1A2A1A] flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#2D4F1E]" />
                <span>
                  {lang === 'BN'
                    ? `আগামী ${forecastDays.length} দিনের আবহাওয়া ও ফসল কাটার উপযোগীতা:`
                    : `${forecastDays.length}-Day Weather Forecast & Harvest Suitability Index:`}
                </span>
              </h4>

              <div className="flex items-center gap-2 text-xs font-bold">
                <button
                  onClick={() => setActiveTab('FORECAST')}
                  className={`px-3 py-1 rounded-xl transition-all cursor-pointer ${
                    activeTab === 'FORECAST' ? 'bg-[#2D4F1E] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {lang === 'BN' ? `${forecastDays.length}-দিনের ভিউ` : `${forecastDays.length}-Day Grid`}
                </button>
                <button
                  onClick={() => setActiveTab('HARVEST_IMPACT')}
                  className={`px-3 py-1 rounded-xl transition-all cursor-pointer ${
                    activeTab === 'HARVEST_IMPACT' ? 'bg-[#2D4F1E] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {lang === 'BN' ? 'তারিখ ইমপ্যাক্ট টেস্ট' : 'Interactive Harvest Test'}
                </button>
              </div>
            </div>

            {/* DYNAMIC FORECAST GRID CARDS */}
            {activeTab === 'FORECAST' && (
              <div className={`grid ${getGridColsClass(forecastDays.length)} gap-3`}>
                {forecastDays.map((day, idx) => {
                  const suitabilityInfo = getSuitabilityBadge(day.harvestSuitability);
                  const isSelected = selectedHarvestDayIndex === idx;
                  const iconKey = `day-${idx}`;

                  return (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 15, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ duration: 0.3, delay: idx * 0.05, ease: 'easeOut' }}
                      whileHover={{ y: -3, transition: { duration: 0.15 } }}
                      onClick={() => setSelectedHarvestDayIndex(idx)}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer space-y-2.5 relative ${
                        isSelected
                          ? 'bg-emerald-50 border-[#2D4F1E] shadow-md ring-2 ring-[#2D4F1E]/20'
                          : 'bg-gray-50 border-gray-200 hover:border-gray-300 hover:bg-white'
                      }`}
                    >
                      <div className="text-center border-b border-gray-200 pb-1.5">
                        <span className="text-xs font-black text-gray-900 block">{day.dayName}</span>
                        <span className="text-[10px] font-bold text-gray-400">{day.dateStr}</span>
                      </div>

                      {/* WeatherAPI Condition Icon & Temp */}
                      <div className="text-center space-y-1">
                        <div className="h-10 flex items-center justify-center">
                          {day.conditionIcon && !iconErrorMap[iconKey] ? (
                            <img
                              src={day.conditionIcon}
                              alt={day.condition}
                              referrerPolicy="no-referrer"
                              onError={() => setIconErrorMap((prev) => ({ ...prev, [iconKey]: true }))}
                              className="w-10 h-10 object-contain"
                            />
                          ) : (
                            renderConditionIcon(day.condition, 'w-7 h-7')
                          )}
                        </div>
                        <div className="text-sm font-black text-gray-800">
                          {day.tempMax}° / <span className="text-gray-400 font-normal">{day.tempMin}°C</span>
                        </div>
                        <div className="text-[11px] font-bold text-gray-600 truncate" title={day.condition}>
                          {day.condition}
                        </div>
                      </div>

                      {/* Rain & Humidity metrics */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[10px] font-bold text-gray-500">
                          <span>{lang === 'BN' ? 'বৃষ্টি:' : 'Rain:'}</span>
                          <span className={day.rainfallMm > 10 ? 'text-blue-600 font-black' : 'text-gray-700'}>
                            {day.rainfallMm} mm {typeof day.rainChancePct === 'number' ? `(${day.rainChancePct}%)` : ''}
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              day.rainfallMm > 20 ? 'bg-blue-600' : day.rainfallMm > 5 ? 'bg-sky-400' : 'bg-emerald-400'
                            }`}
                            style={{ width: `${Math.min(100, Math.max(6, (day.rainfallMm / 40) * 100))}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-[10px] font-semibold text-gray-500 pt-0.5">
                          <span>💧 {day.humidityPct}%</span>
                          <span>💨 {day.windSpeedKmh} km/h</span>
                        </div>
                      </div>

                      {/* Suitability Pill */}
                      <div className={`p-1.5 rounded-xl border text-[10px] font-black text-center ${suitabilityInfo.bg}`}>
                        <div className="truncate">{suitabilityInfo.icon} {suitabilityInfo.text}</div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}

            {/* INTERACTIVE SCHEDULED HARVEST IMPACT EVALUATOR */}
            {(activeTab === 'HARVEST_IMPACT' || selectedHarvestDay) && selectedHarvestDay && (
              <div className="bg-emerald-950 text-white p-6 rounded-3xl space-y-4 shadow-lg border border-emerald-900">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-emerald-400" />
                    <h5 className="font-black text-sm text-white">
                      {lang === 'BN' ? 'নির্ধারিত ফসল কর্তন তারিখ মূল্যায়ন কেন্দ্র:' : 'Scheduled Harvest Date Evaluation Simulator'}
                    </h5>
                  </div>
                  <span className="text-xs text-emerald-300 font-bold bg-white/10 px-3 py-1 rounded-full">
                    {lang === 'BN' ? 'নির্বাচিত:' : 'Selected:'} {selectedHarvestDay.dayName} ({selectedHarvestDay.dateStr})
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  {/* Weather Snapshot */}
                  <div className="bg-white/10 p-4 rounded-2xl border border-white/10 space-y-2">
                    <span className="text-[10px] font-bold uppercase text-emerald-300 block">
                      {lang === 'BN' ? 'দিনের আবহাওয়া অবস্থা' : 'Day Weather Conditions'}
                    </span>
                    <div className="text-base font-black text-white flex items-center gap-2">
                      <span>{selectedHarvestDay.condition}</span>
                    </div>
                    <div className="space-y-1 text-gray-200 font-medium text-[11px]">
                      <div>🌡️ {lang === 'BN' ? 'তাপমাত্রা:' : 'Temperature:'} <strong>{selectedHarvestDay.tempMax}°C / {selectedHarvestDay.tempMin}°C</strong></div>
                      <div>🌧️ {lang === 'BN' ? 'বৃষ্টিপাত:' : 'Expected Rain:'} <strong>{selectedHarvestDay.rainfallMm} mm ({selectedHarvestDay.rainChancePct ?? 0}%)</strong></div>
                      <div>💧 {lang === 'BN' ? 'আর্দ্রতা:' : 'Avg Humidity:'} <strong>{selectedHarvestDay.humidityPct}%</strong></div>
                      <div>💨 {lang === 'BN' ? 'সর্বোচ্চ বাতাস:' : 'Max Wind:'} <strong>{selectedHarvestDay.windSpeedKmh} km/h</strong></div>
                      {(selectedHarvestDay.sunrise || selectedHarvestDay.sunset) && (
                        <div>🌅 {selectedHarvestDay.sunrise} / 🌇 {selectedHarvestDay.sunset}</div>
                      )}
                    </div>
                  </div>

                  {/* Harvest Risk Assessment */}
                  <div className="bg-white/10 p-4 rounded-2xl border border-white/10 space-y-2 md:col-span-2">
                    <span className="text-[10px] font-bold uppercase text-amber-300 block">
                      {lang === 'BN' ? 'কৃষি ফসল কাটার নিরাপত্তা বিশ্লেষণ' : 'Agronomic Harvest Safety & Loss Risk'}
                    </span>

                    <div className="flex items-center gap-2">
                      <span className="text-sm font-black px-3 py-1 rounded-xl bg-white/10 border border-white/20">
                        {lang === 'BN' ? 'উপযোগীতা:' : 'Suitability:'} {selectedHarvestDay.harvestSuitability}
                      </span>
                    </div>

                    <p className="text-xs text-gray-100 font-medium leading-relaxed bg-black/20 p-3 rounded-xl border border-white/5">
                      {selectedHarvestDay.riskNote}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <span className="text-[11px] text-emerald-200 font-medium">
                        {selectedHarvestDay.harvestSuitability === 'EXCELLENT' || selectedHarvestDay.harvestSuitability === 'FAIR'
                          ? (lang === 'BN' ? '✅ এই তারিখে ফসল কাটা নিরাপদ।' : '✅ Safe to execute harvesting on this date.')
                          : (lang === 'BN' ? '⚠️ উচ্চ আর্দ্রতা বা বৃষ্টির ঝুঁকি রয়েছে। তারিখ পরিবর্তন বিবেচনা করুন।' : '⚠️ High rain/moisture risk on this date. Consider shifting harvest date.')}
                      </span>

                      <button
                        onClick={handleSaveClimateAdvisory}
                        className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-gray-950 font-black text-xs rounded-xl shadow transition-all cursor-pointer flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{lang === 'BN' ? 'বিজ্ঞপ্তি ফিল্ড লগে যোগ করুন' : 'Save Weather Advisory'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* DATA SOURCE CITATION */}
          {groundingSources.length > 0 && (
            <div className="bg-gray-50 p-4 rounded-2xl border border-gray-200 text-xs space-y-2">
              <div className="flex items-center gap-1.5 text-gray-500 font-bold text-[11px]">
                <Search className="w-3.5 h-3.5 text-[#2D4F1E]" />
                <span>{lang === 'BN' ? 'লাইভ আবহাওয়া ডেটা উৎস:' : 'Live Meteorological Data Source:'}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {groundingSources.map((source, idx) => (
                  <a
                    key={idx}
                    href={source.uri}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 bg-white hover:bg-gray-100 border border-gray-200 px-3 py-1.5 rounded-xl font-bold text-gray-700 text-[11px] transition-all"
                  >
                    <ExternalLink className="w-3 h-3 text-sky-600" />
                    <span className="truncate max-w-[240px]">{source.title}</span>
                  </a>
                ))}
              </div>
            </div>
          )}

        </div>
      ) : null}

    </div>
  );
};
