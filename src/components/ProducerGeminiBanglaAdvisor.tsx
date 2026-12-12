import React, { useState, useRef, useEffect } from "react";
import {
  Sparkles,
  Mic,
  MicOff,
  Send,
  Volume2,
  Square,
  Image as ImageIcon,
  X,
  RotateCcw,
  Loader2,
  AlertCircle,
  MessageSquareHeart,
  Sprout,
  CheckCircle2,
} from "lucide-react";
import { FarmerProfile, LanguageMode, CropBatch } from "../types";

interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  imagePreview?: string;
  timestamp: string;
}

interface ProducerGeminiBanglaAdvisorProps {
  farmerName: string;
  district: string;
  farmerProfile?: FarmerProfile;
  cropBatches: CropBatch[];
  farmerId: number;
  lang: LanguageMode;
  addLog?: (msg: string) => void;
}

const QUICK_BANGLA_PROMPTS = [
  {
    label: "ধানের পাতায় দাগ ও ব্লাস্ট রোগ",
    prompt: "আমার বোরো ধানের পাতায় বাদামী দাগ ও ব্লাস্টের লক্ষণ দেখা যাচ্ছে। বিঘা প্রতি জৈব ও নিরাপদ প্রতিকার কী?",
  },
  {
    label: "বোরো ধানে সারের সঠিক মাত্রা",
    prompt: "প্রতি বিঘা (৩৩ শতাংশ) জমিতে বোরো ধানের চারা রোপণের পর ইউরিয়া, টিএসপি, এমওপি ও জিপসাম কখন ও কত কেজি দেব?",
  },
  {
    label: "বৃষ্টির আগে পাকা ফসল রক্ষা",
    prompt: "আগামী ৩ দিনের মধ্যে বৃষ্টির সম্ভাবনা থাকলে পাকা ধান বা আলু কাটা ও শুকানোর জন্য কী ব্যবস্থা নেব?",
  },
  {
    label: "পেঁয়াজ ও আলু সংরক্ষণ টিপস",
    prompt: "ফসল তোলার পর পেঁয়াজ ও আলু পচন রোধ করে দীর্ঘদিন ভালো রাখতে মাচা ও বাতাস চলাচলের সঠিক নিয়ম বলুন।",
  },
  {
    label: "সরাসরি ক্রেতার কাছে ন্যায্য দাম",
    prompt: "মধ্যস্বত্বভোগী ছাড়া গ্রেড 'এ' মান বজায় রেখে সরাসরি পাইকারি ক্রেতা ও এসক্রো চুক্তিতে বেশি দাম পাওয়ার উপায় কী?",
  },
];

export const ProducerGeminiBanglaAdvisor: React.FC<ProducerGeminiBanglaAdvisorProps> = ({
  farmerName,
  district,
  farmerProfile,
  cropBatches,
  farmerId,
  lang,
  addLog,
}) => {
  const isBn = lang === "BN";

  const activeCrops = Array.from(
    new Set(
      cropBatches
        .filter((b) => b.farmer_id === farmerId)
        .map((b) => b.crop_name)
    )
  );

  const buildWelcomeMessage = (): ChatMessage => ({
    id: `welcome-${farmerId}`,
    role: "model",
    text: `আসসালামু আলাইকুম ${farmerName}! আমি স্মার্টফার্মার জেমিনি কৃষি বন্ধু।\n\n${district} অঞ্চলে আপনার ${farmerProfile?.farm_size_acres ?? 2.5} একর জমি ও ফসল (${
      activeCrops.length > 0 ? activeCrops.join(", ") : "ধান ও মৌসুমি ফসল"
    }) সম্পর্কে যেকোনো প্রশ্ন আমাকে বাংলায় লিখে বা মাইক্রোফোনে কথা বলে জিজ্ঞাসা করতে পারেন। ফসলের পাতার ছবি তুলেও পরামর্শ নিতে পারবেন!`,
    timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
  });

  const [messages, setMessages] = useState<ChatMessage[]>([buildWelcomeMessage()]);
  const [inputText, setInputText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  // Voice recording & transcription state
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  // Image attachment state
  const [attachedImage, setAttachedImage] = useState<{
    base64: string;
    mimeType: string;
    previewUrl: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Voice playback (TTS) state
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [loadingTtsId, setLoadingTtsId] = useState<string | null>(null);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);

  const chatScrollRef = useRef<HTMLDivElement | null>(null);

  // Reset welcome banner cleanly when switching farmer persona
  useEffect(() => {
    stopAudioPlayback();
    setMessages([buildWelcomeMessage()]);
    setErrorBanner(null);
    setAttachedImage(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [farmerId]);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages, isSending, isTranscribing]);

  useEffect(() => {
    return () => {
      stopAudioPlayback();
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const stopAudioPlayback = () => {
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
      audioPlayerRef.current.currentTime = 0;
      audioPlayerRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingMsgId(null);
  };

  const speakBanglaMessage = async (msgId: string, text: string) => {
    if (speakingMsgId === msgId) {
      stopAudioPlayback();
      return;
    }
    stopAudioPlayback();
    setLoadingTtsId(msgId);

    try {
      const res = await fetch("/api/producer-gemini-tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });

      if (!res.ok) {
        throw new Error("TTS service unavailable");
      }

      const data = await res.json();
      if (!data.audioBase64) {
        throw new Error("Empty audio");
      }

      const audio = new Audio(`data:${data.mimeType || "audio/wav"};base64,${data.audioBase64}`);
      audioPlayerRef.current = audio;
      setSpeakingMsgId(msgId);

      audio.onended = () => {
        setSpeakingMsgId(null);
        audioPlayerRef.current = null;
      };
      audio.onerror = () => {
        setSpeakingMsgId(null);
        audioPlayerRef.current = null;
      };
      await audio.play();
    } catch {
      // Browser speechSynthesis fallback so farmer can still hear Bangla guidance if TTS quota/network is busy
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        const cleanSpeech = text.replace(/[*#_`~]/g, "").trim();
        const utterance = new SpeechSynthesisUtterance(cleanSpeech);
        utterance.lang = "bn-BD";
        utterance.rate = 0.95;
        setSpeakingMsgId(msgId);
        utterance.onend = () => setSpeakingMsgId(null);
        utterance.onerror = () => setSpeakingMsgId(null);
        window.speechSynthesis.speak(utterance);
      }
    } finally {
      setLoadingTtsId(null);
    }
  };

  const sendMessageToGemini = async (overrideText?: string) => {
    const textToSend = (overrideText !== undefined ? overrideText : inputText).trim();
    const imageSnapshot = attachedImage;

    if (!textToSend && !imageSnapshot) return;
    if (isSending) return;

    setErrorBanner(null);

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: textToSend || "ফসলের ছবি দেখে পরামর্শ দিন।",
      imagePreview: imageSnapshot?.previewUrl,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    const historyPayload = messages
      .filter((m) => !m.id.startsWith("welcome-"))
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    if (overrideText === undefined) setInputText("");
    setAttachedImage(null);
    setIsSending(true);

    try {
      const res = await fetch("/api/producer-gemini-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMsg.text,
          history: historyPayload,
          farmerContext: {
            name: farmerName,
            district,
            farmSizeAcres: farmerProfile?.farm_size_acres,
            level: farmerProfile?.current_level,
            activeCrops,
            lang,
          },
          imageBase64: imageSnapshot?.base64,
          imageMimeType: imageSnapshot?.mimeType,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || `Request failed (${res.status})`);
      }

      const replyMsg: ChatMessage = {
        id: `model-${Date.now()}`,
        role: "model",
        text: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, replyMsg]);
      addLog?.(`Gemini Bangla Advisor replied to producer '${farmerName}'.`);

      if (autoSpeak) {
        speakBanglaMessage(replyMsg.id, replyMsg.text);
      }
    } catch (err: any) {
      setErrorBanner(
        err?.message ||
          (isBn
            ? "জেমিনি পরামর্শকের সাথে সংযোগ করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।"
            : "Could not reach Gemini Advisor. Please try again.")
      );
    } finally {
      setIsSending(false);
    }
  };

  const handleToggleVoiceRecording = async () => {
    if (isRecording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      return;
    }

    setErrorBanner(null);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setErrorBanner(
        isBn
          ? "আপনার ব্রাউজারে মাইক্রোফোন রেকর্ডিং সমর্থিত নয়।"
          : "Microphone recording is not supported in this browser."
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      audioChunksRef.current = [];

      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm"
        : MediaRecorder.isTypeSupported("audio/mp4")
        ? "audio/mp4"
        : "";

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        mediaStreamRef.current = null;

        const audioBlob = new Blob(audioChunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
        if (audioBlob.size < 500) {
          setErrorBanner(
            isBn
              ? "কোনো কথা শোনা যায়নি। আবার মাইক চেপে স্পষ্টভাবে বাংলায় বলুন।"
              : "Recording too short. Please press the mic and speak clearly in Bangla."
          );
          return;
        }

        setIsTranscribing(true);
        try {
          const base64Audio = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
              const result = String(reader.result || "");
              const commaIdx = result.indexOf(",");
              resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
            };
            reader.onerror = () => reject(new Error("Audio read failed"));
            reader.readAsDataURL(audioBlob);
          });

          const res = await fetch("/api/producer-gemini-transcribe", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              audioBase64: base64Audio,
              mimeType: recorder.mimeType || "audio/webm",
            }),
          });

          const data = await res.json().catch(() => ({}));
          if (!res.ok) {
            throw new Error(data.error || "Voice transcription failed");
          }

          if (data.transcript) {
            await sendMessageToGemini(data.transcript);
          }
        } catch (err: any) {
          setErrorBanner(
            err?.message ||
              (isBn
                ? "ভয়েস টেক্সটে রূপান্তর করা যায়নি। অনুগ্রহ করে লিখে প্রশ্ন করুন।"
                : "Could not transcribe voice recording. Please type your question.")
          );
        } finally {
          setIsTranscribing(false);
        }
      };

      recorder.start();
      setIsRecording(true);
    } catch {
      setErrorBanner(
        isBn
          ? "মাইক্রোফোন ব্যবহারের অনুমতি দেওয়া হয়নি। অনুগ্রহ করে ব্রাউজারে মাইক্রোফোন অনুমতি দিন।"
          : "Microphone access denied. Please allow microphone permissions to talk in Bangla."
      );
    }
  };

  const handleImagePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setErrorBanner(isBn ? "শুধুমাত্র ছবি ফাইল আপলোড করুন।" : "Please upload a valid image file.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = String(reader.result || "");
      const commaIdx = dataUrl.indexOf(",");
      if (commaIdx >= 0) {
        setAttachedImage({
          base64: dataUrl.slice(commaIdx + 1),
          mimeType: file.type,
          previewUrl: dataUrl,
        });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleResetChat = () => {
    stopAudioPlayback();
    setMessages([buildWelcomeMessage()]);
    setErrorBanner(null);
    setAttachedImage(null);
  };

  return (
    <section
      id="gemini-bangla-advisor"
      className="bg-white rounded-3xl border-2 border-[#2D4F1E]/15 shadow-sm overflow-hidden text-[#1A2A1A]"
    >
      {/* Top Advisor Header */}
      <div className="bg-gradient-to-r from-[#1E3A14] via-[#2D4F1E] to-[#23471A] text-white px-6 py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 bg-emerald-400/20 text-emerald-200 border border-emerald-300/30 px-2.5 py-0.5 rounded-full text-[11px] font-bold">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Gemini 4 • বাংলা কৃষি পরামর্শক</span>
            </span>
            <span className="inline-flex items-center gap-1 bg-white/10 text-amber-200 px-2.5 py-0.5 rounded-full text-[11px] font-semibold">
              <Sprout className="w-3 h-3" />
              <span>{district}</span>
            </span>
          </div>

          <h3 className="text-xl md:text-2xl font-extrabold tracking-tight flex items-center gap-2">
            <MessageSquareHeart className="w-6 h-6 text-amber-300 shrink-0" />
            <span>
              {isBn
                ? "জেমিনি বাংলা কৃষি বন্ধু — কথা বলুন ও পরামর্শ নিন"
                : "Gemini Bangla Agri Advisor — Talk & Get Farming Advice"}
            </span>
          </h3>

          <p className="text-xs md:text-sm text-emerald-100/90 max-w-2xl">
            {isBn
              ? "মাইক্রোফোনে বাংলায় কথা বলে, লিখে অথবা ফসলের পাতার ছবি দিয়ে সার, রোগবালাই, আবহাওয়া ও বাজারদর সম্পর্কে তাৎক্ষণিক পরামর্শ নিন।"
              : "Speak in Bangla using the microphone, type in Bangla, or attach a crop photo to receive instant DAE-aligned guidance on pests, fertilizers, weather, and selling."}
          </p>
        </div>

        {/* Header Controls: Auto-Speak & New Chat */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              const next = !autoSpeak;
              setAutoSpeak(next);
              if (!next) stopAudioPlayback();
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              autoSpeak
                ? "bg-amber-400 text-[#1A2A1A] border-amber-300 shadow-sm"
                : "bg-white/10 text-white border-white/20 hover:bg-white/20"
            }`}
          >
            <Volume2 className="w-4 h-4" />
            <span>
              {autoSpeak
                ? isBn
                  ? "অটো-ভয়েস চালু"
                  : "Auto-Speak ON"
                : isBn
                ? "অটো-ভয়েস বন্ধ"
                : "Auto-Speak OFF"}
            </span>
          </button>

          <button
            type="button"
            onClick={handleResetChat}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-all cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isBn ? "নতুন আলোচনা" : "New Chat"}</span>
          </button>
        </div>
      </div>

      {/* Quick-Tap Bangla Question Chips */}
      <div className="bg-[#F4F1EA]/80 border-b border-[#1A2A1A]/10 px-6 py-3">
        <div className="flex items-center gap-2 mb-2 text-[11px] font-bold text-[#2D4F1E] uppercase tracking-wider">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          <span>{isBn ? "দ্রুত বাংলায় জিজ্ঞাসা করুন:" : "Quick Bangla Questions (Tap to Ask):"}</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {QUICK_BANGLA_PROMPTS.map((item, idx) => (
            <button
              key={idx}
              type="button"
              disabled={isSending || isTranscribing}
              onClick={() => sendMessageToGemini(item.prompt)}
              className="text-xs font-semibold bg-white hover:bg-[#2D4F1E] hover:text-white text-[#1A2A1A] border border-[#2D4F1E]/20 px-3 py-1.5 rounded-full transition-colors cursor-pointer disabled:opacity-50 shadow-2xs"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Error Alert Banner (if API key missing, quota hit, or mic denied) */}
      {errorBanner && (
        <div className="mx-6 mt-4 p-3.5 bg-red-50 border border-red-200 rounded-2xl flex items-start justify-between gap-3 text-xs text-red-800">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span className="font-medium leading-relaxed">{errorBanner}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorBanner(null)}
            className="text-red-500 hover:text-red-700 cursor-pointer shrink-0"
            aria-label="Close error"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Conversation Message Area */}
      <div
        ref={chatScrollRef}
        className="p-6 space-y-4 max-h-[420px] overflow-y-auto bg-gradient-to-b from-white to-[#FAF9F6]"
      >
        {messages.map((msg) => {
          const isUser = msg.role === "user";
          const isSpeakingThis = speakingMsgId === msg.id;
          const isLoadingThisTts = loadingTtsId === msg.id;

          return (
            <div
              key={msg.id}
              className={`flex ${isUser ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[88%] md:max-w-[78%] rounded-2xl px-4 py-3 shadow-2xs space-y-2 ${
                  isUser
                    ? "bg-[#2D4F1E] text-white rounded-br-sm"
                    : "bg-[#F4F1EA] text-[#1A2A1A] border border-[#1A2A1A]/10 rounded-bl-sm"
                }`}
              >
                <div className="flex items-center justify-between gap-4 text-[10px] font-bold uppercase tracking-wider opacity-80">
                  <span>
                    {isUser
                      ? `${farmerName} (${isBn ? "কৃষক" : "Producer"})`
                      : isBn
                      ? "জেমিনি কৃষি বন্ধু"
                      : "Gemini Agri Advisor"}
                  </span>
                  <span>{msg.timestamp}</span>
                </div>

                {msg.imagePreview && (
                  <img
                    src={msg.imagePreview}
                    alt="Attached crop photo"
                    className="max-h-44 rounded-xl border border-white/20 object-cover"
                  />
                )}

                <div className="text-sm leading-relaxed whitespace-pre-line font-medium">
                  {msg.text}
                </div>

                {!isUser && (
                  <div className="pt-1 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => speakBanglaMessage(msg.id, msg.text)}
                      disabled={isLoadingThisTts}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                        isSpeakingThis
                          ? "bg-amber-500 text-white"
                          : "bg-white text-[#2D4F1E] border border-[#2D4F1E]/20 hover:bg-[#2D4F1E] hover:text-white"
                      }`}
                    >
                      {isLoadingThisTts ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : isSpeakingThis ? (
                        <Square className="w-3 h-3 fill-current" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {isLoadingThisTts
                          ? isBn
                            ? "ভয়েস তৈরি হচ্ছে..."
                            : "Preparing voice..."
                          : isSpeakingThis
                          ? isBn
                            ? "থামান"
                            : "Stop"
                          : isBn
                          ? "বাংলায় শুনুন"
                          : "Listen in Bangla"}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {(isSending || isTranscribing) && (
          <div className="flex justify-start">
            <div className="bg-[#F4F1EA] border border-[#1A2A1A]/10 rounded-2xl rounded-bl-sm px-4 py-3 flex items-center gap-2.5 text-xs font-bold text-[#2D4F1E]">
              <Loader2 className="w-4 h-4 animate-spin text-[#F97316]" />
              <span>
                {isTranscribing
                  ? isBn
                    ? "আপনার বাংলা কথা শোনা ও বোঝা হচ্ছে..."
                    : "Transcribing your Bangla voice..."
                  : isBn
                  ? "জেমিনি আপনার ফসলের পরামর্শ প্রস্তুত করছে..."
                  : "Gemini is preparing your Bangla farming advice..."}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Composer Bar (Voice Mic + Photo Upload + Bangla Text Input + Send) */}
      <div className="p-4 md:p-5 bg-white border-t border-[#1A2A1A]/10 space-y-3">
        {attachedImage && (
          <div className="inline-flex items-center gap-2 bg-[#F4F1EA] border border-[#2D4F1E]/20 px-3 py-1.5 rounded-xl">
            <img
              src={attachedImage.previewUrl}
              alt="Crop preview"
              className="w-8 h-8 rounded-lg object-cover"
            />
            <span className="text-xs font-bold text-[#2D4F1E]">
              {isBn ? "ফসলের ছবি সংযুক্ত হয়েছে" : "Crop photo attached"}
            </span>
            <button
              type="button"
              onClick={() => setAttachedImage(null)}
              className="text-gray-500 hover:text-red-600 cursor-pointer"
              aria-label="Remove attached photo"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {isRecording && (
          <div className="flex items-center justify-between bg-red-50 border border-red-200 rounded-xl px-4 py-2 text-xs text-red-700 font-bold">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-ping" />
              <span>
                {isBn
                  ? "মাইক্রোফোন চালু আছে — বাংলায় আপনার প্রশ্ন বলুন, বলা শেষে লাল বাটনে চাপুন"
                  : "Recording Bangla voice — speak clearly, then tap Stop to send"}
              </span>
            </div>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessageToGemini();
          }}
          className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
        >
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleToggleVoiceRecording}
              disabled={isSending || isTranscribing}
              className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-3 rounded-2xl text-xs font-extrabold transition-all cursor-pointer disabled:opacity-50 ${
                isRecording
                  ? "bg-red-600 hover:bg-red-700 text-white shadow-md"
                  : "bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300"
              }`}
              title={isBn ? "বাংলায় কথা বলুন" : "Talk in Bangla"}
            >
              {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              <span>
                {isRecording
                  ? isBn
                    ? "থামুন ও পাঠান"
                    : "Stop & Send"
                  : isBn
                  ? "কথা বলুন"
                  : "Talk (বাংলা)"}
              </span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImagePick}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isSending || isTranscribing}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-3 rounded-2xl text-xs font-bold bg-[#F4F1EA] hover:bg-[#E7E2D6] text-[#1A2A1A] border border-[#1A2A1A]/15 transition-colors cursor-pointer disabled:opacity-50"
              title={isBn ? "ফসল বা পাতার ছবি যুক্ত করুন" : "Attach crop/leaf photo"}
            >
              <ImageIcon className="w-4 h-4 text-[#2D4F1E]" />
              <span className="hidden md:inline">{isBn ? "ছবি" : "Photo"}</span>
            </button>
          </div>

          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={
              isBn
                ? "বাংলায় লিখুন: যেমন — আমার ধানের পাতা হলুদ হয়ে যাচ্ছে কী সার দেব?"
                : "Type in Bangla (e.g. ধানের পাতা হলুদ হয়ে যাচ্ছে কী করব?)..."
            }
            disabled={isSending || isTranscribing || isRecording}
            className="flex-1 bg-[#F4F1EA]/70 border border-[#1A2A1A]/15 focus:border-[#2D4F1E] focus:bg-white rounded-2xl px-4 py-3 text-sm text-[#1A2A1A] placeholder:text-gray-400 outline-none transition-all"
          />

          <button
            type="submit"
            disabled={isSending || isTranscribing || isRecording || (!inputText.trim() && !attachedImage)}
            className="inline-flex items-center justify-center gap-2 bg-[#2D4F1E] hover:bg-[#1E3A14] disabled:bg-gray-300 text-white font-extrabold text-xs px-5 py-3 rounded-2xl transition-all cursor-pointer disabled:cursor-not-allowed shadow-sm shrink-0"
          >
            {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            <span>{isBn ? "পরামর্শ নিন" : "Ask Gemini"}</span>
          </button>
        </form>
      </div>
    </section>
  );
};
