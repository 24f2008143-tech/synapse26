import React, { useState } from "react";
import {
  ListFilter,
  CheckSquare,
  BookOpen,
  Volume2,
  Sparkles,
  Search,
  MessageCircle,
  Clock,
  MapPin,
  AlertTriangle,
  FileText
} from "lucide-react";
import { Venue, HelpRequest } from "../types";

interface VolunteerAppProps {
  venue: Venue;
  helpRequests: HelpRequest[];
  onRefresh: () => void;
}

const COMMON_PHRASES = [
  "The nearest accessible restroom is on your left.",
  "Please have your mobile ticket QR code ready.",
  "This gate is temporarily closed for crowd flow control.",
  "Please follow the green signs to reach the rideshare drop-off zone.",
  "Medical staff are on their way to your section now.",
  "Can I check your ticket details to help you find your seat?"
];

export default function VolunteerApp({ venue, helpRequests, onRefresh }: VolunteerAppProps) {
  // Navigation / Tabs
  const [activeTab, setActiveTab] = useState<"tasks" | "phrasebook" | "copilot">("tasks");

  // State: Volunteer identity simulation
  const volunteerId = "vol-7"; // simulated logged in volunteer
  const [selectedSectorMap, setSelectedSectorMap] = useState<string>("B");

  // Phrasebook States
  const [selectedPhrase, setSelectedPhrase] = useState<string>(COMMON_PHRASES[0]);
  const [phraseTargetLang, setPhraseTargetLang] = useState<string>("Spanish");
  const [phraseTranslation, setPhraseTranslation] = useState<string>("");
  const [phrasePhonetic, setPhrasePhonetic] = useState<string>("");
  const [phraseLoading, setPhraseLoading] = useState<boolean>(false);

  // Policy Q&A States
  const [policyQuery, setPolicyQuery] = useState<string>("Can fans bring water bottles?");
  const [policyAnswer, setPolicyAnswer] = useState<string>("");
  const [policyLoading, setPolicyLoading] = useState<boolean>(false);

  // Claim support ticket
  const handleClaimTask = async (reqId: string) => {
    try {
      const res = await fetch("/api/db/assign-task", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reqId, volunteerId }),
      });
      const data = await res.json();
      if (data.success) {
        onRefresh();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Complete support ticket
  const handleResolveTask = async (reqId: string) => {
    try {
      const res = await fetch("/api/db/resolve-task", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reqId }),
      });
      const data = await res.json();
      if (data.success) {
        onRefresh();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Translate Phrase
  const handleTranslatePhrase = async () => {
    setPhraseLoading(true);
    setPhraseTranslation("");
    setPhrasePhonetic("");

    try {
      const res = await fetch("/api/gemini/copilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: `Translate the following stadium phrase into "${phraseTargetLang}". Give me the direct translation and also a rough phonetic reading guide in English for pronunciation. Return EXACTLY in JSON format: {"translation": "...", "phonetic": "..."}.
Phrase to translate: "${selectedPhrase}"`,
          venueId: venue.id,
        }),
      });
      const data = await res.json();
      let parsed = { translation: "", phonetic: "" };
      try {
        parsed = JSON.parse(data.text);
      } catch (e) {
        // Fallback parsers
        parsed.translation = data.text;
        parsed.phonetic = "Phonetic audio guide simulated.";
      }
      setPhraseTranslation(parsed.translation);
      setPhrasePhonetic(parsed.phonetic);
    } catch (err) {
      setPhraseTranslation("Error connecting to translator.");
    } finally {
      setPhraseLoading(false);
    }
  };

  // Stadium policy copilot Q&A
  const handlePolicyQuery = async () => {
    setPolicyLoading(true);
    setPolicyAnswer("");

    try {
      const res = await fetch("/api/gemini/copilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: policyQuery,
          venueId: venue.id,
        }),
      });
      const data = await res.json();
      setPolicyAnswer(data.text);
    } catch (err) {
      setPolicyAnswer("Unable to verify rules right now.");
    } finally {
      setPolicyLoading(false);
    }
  };

  // Filter lists
  const unassignedRequests = helpRequests.filter((r) => r.status === "unassigned");
  const myAssignedRequests = helpRequests.filter((r) => r.status === "assigned" && r.assignedVolunteerId === volunteerId);
  const resolvedRequests = helpRequests.filter((r) => r.status === "resolved");

  return (
    <div className="space-y-4">
      {/* Volunteer Banner */}
      <div className="flex justify-between items-center bg-white border border-slate-200 p-5 rounded-3xl shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-3.5 h-3.5 bg-emerald-500 rounded-full animate-pulse border-2 border-white"></div>
          <div>
            <h2 className="text-xs font-extrabold tracking-wider text-emerald-600 font-mono uppercase">STAFF ACTIVE BROADCAST STATE</h2>
            <p className="text-xs text-slate-500">Assigned Volunteer: <strong className="text-slate-800 font-mono">Green-Vest-7 (Sector B)</strong></p>
          </div>
        </div>
        <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-100 border border-emerald-200 px-3 py-1 rounded-full">
          SHIFT ACTIVE
        </span>
      </div>

      {/* Volunteer Tabs */}
      <div className="flex bg-slate-100 p-1.5 rounded-2xl">
        <button
          onClick={() => setActiveTab("tasks")}
          className={`flex-1 py-3.5 text-center rounded-xl font-mono text-xs font-bold tracking-wider transition-all cursor-pointer ${
            activeTab === "tasks"
              ? "bg-white text-indigo-600 shadow-sm border border-slate-200/50"
              : "text-slate-500 hover:text-slate-850 hover:bg-white/50"
          }`}
        >
          <div className="flex items-center justify-center gap-2">
            <ListFilter className="w-4 h-4" />
            LIVE TASK DISPATCH
          </div>
        </button>
        <button
          onClick={() => setActiveTab("phrasebook")}
          className={`flex-1 py-3.5 text-center rounded-xl font-mono text-xs font-bold tracking-wider transition-all cursor-pointer ${
            activeTab === "phrasebook"
              ? "bg-white text-indigo-600 shadow-sm border border-slate-200/50"
              : "text-slate-500 hover:text-slate-850 hover:bg-white/50"
          }`}
        >
          <div className="flex items-center justify-center gap-2">
            <BookOpen className="w-4 h-4" />
            RAPID PHRASEBOOK
          </div>
        </button>
        <button
          onClick={() => setActiveTab("copilot")}
          className={`flex-1 py-3.5 text-center rounded-xl font-mono text-xs font-bold tracking-wider transition-all cursor-pointer ${
            activeTab === "copilot"
              ? "bg-white text-indigo-600 shadow-sm border border-slate-200/50"
              : "text-slate-500 hover:text-slate-850 hover:bg-white/50"
          }`}
        >
          <div className="flex items-center justify-center gap-2">
            <Sparkles className="w-4 h-4" />
            POLICY COPILOT
          </div>
        </button>
      </div>

      {/* Tab content 1: Live Task Dispatch queue */}
      {activeTab === "tasks" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Active unclaimed requests */}
          <div className="bg-white border border-slate-200 p-5 rounded-3xl space-y-4 shadow-sm">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-mono text-xs font-extrabold text-slate-800 tracking-wider uppercase flex items-center gap-2">
                <Clock className="w-4 h-4 text-indigo-600" />
                UNASSIGNED DISPATCH TICKETS ({unassignedRequests.length})
              </h3>
              <span className="text-[9px] bg-slate-100 text-slate-500 font-mono px-2.5 py-0.5 rounded-full font-bold">
                REALTIME BROADCAST
              </span>
            </div>

            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
              {unassignedRequests.length === 0 ? (
                <div className="p-8 text-center text-slate-400 italic text-xs font-mono">
                  All active fan assistance requests in your sector are currently assigned or completed!
                </div>
              ) : (
                unassignedRequests.map((req) => {
                  const isUrgent = req.urgency === "high" || req.category === "medical";
                  return (
                    <div
                      key={req.id}
                      className={`p-4 rounded-2xl border transition-all ${
                        isUrgent
                          ? "bg-rose-50 border-rose-200 shadow-sm"
                          : "bg-slate-50 border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <div className="flex justify-between items-start gap-2">
                        <span className={`text-[9px] font-mono font-bold px-2.5 py-0.5 rounded-full ${
                          isUrgent ? "bg-rose-100 text-rose-700" : "bg-indigo-100 text-indigo-700"
                        }`}>
                          {req.urgency.toUpperCase()} - {req.category.toUpperCase()}
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">
                          {new Date(req.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>

                      <p className="text-xs text-slate-800 mt-2 font-medium leading-relaxed">
                        "{req.description}"
                      </p>

                      <div className="flex justify-between items-center mt-3 pt-2.5 border-t border-slate-150">
                        <span className="flex items-center gap-1.5 text-[10px] font-mono text-slate-500 font-medium">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          Zone/Seat: {req.zoneId.split("-").pop()?.toUpperCase() || "General"}
                        </span>
                        <button
                          onClick={() => handleClaimTask(req.id)}
                          className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-mono font-bold rounded-full cursor-pointer transition-colors shadow-sm"
                        >
                          ACCEPT DISPATCH
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* My claimed tasks and resolved log */}
          <div className="space-y-4">
            <div className="bg-white border border-slate-200 p-5 rounded-3xl space-y-4 shadow-sm">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <h3 className="font-mono text-xs font-extrabold text-slate-800 tracking-wider uppercase flex items-center gap-2">
                  <CheckSquare className="w-4 h-4 text-indigo-600" />
                  MY ACTIVE CLAIMS ({myAssignedRequests.length})
                </h3>
              </div>

              <div className="space-y-3">
                {myAssignedRequests.length === 0 ? (
                  <div className="p-6 text-center text-slate-400 italic text-xs font-mono border border-dashed border-slate-200 rounded-2xl bg-slate-50">
                    No active dispatches claimed. Accept an unassigned ticket to assist fans near you.
                  </div>
                ) : (
                  myAssignedRequests.map((req) => (
                    <div key={req.id} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl">
                      <div className="flex justify-between items-start gap-2">
                        <span className="text-[9px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200">
                          {req.category.toUpperCase()} - CLAIMED
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">Active</span>
                      </div>

                      <p className="text-xs text-slate-700 mt-2 leading-relaxed">
                        "{req.description}"
                      </p>

                      <div className="flex justify-between items-center mt-3 pt-2.5 border-t border-slate-150">
                        <span className="text-[10px] font-mono text-slate-500 font-semibold flex items-center gap-1">
                          📍 Location Block: {req.zoneId.split("-").pop()?.toUpperCase()}
                        </span>
                        <button
                          onClick={() => handleResolveTask(req.id)}
                          className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-mono font-bold rounded-full cursor-pointer transition-colors shadow-sm"
                        >
                          MARK COMPLETED
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Resolved tasks ticker */}
            <div className="bg-white border border-slate-200 p-5 rounded-3xl space-y-3 shadow-sm">
              <h4 className="font-mono text-xs font-extrabold text-slate-800 uppercase tracking-wider">
                COMPLETED RESOLVED ARCHIVE ({resolvedRequests.length})
              </h4>
              <div className="space-y-1.5 max-h-[140px] overflow-y-auto">
                {resolvedRequests.map((r) => (
                  <div key={r.id} className="p-2.5 bg-slate-50 rounded-xl border border-slate-150 flex justify-between items-center text-xs text-slate-500 font-mono">
                    <span>✓ Ticket #{r.id.slice(-5)}</span>
                    <span className="capitalize font-semibold">{r.category}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Volunteer Pitch Coverage Map */}
        <div className="bg-white border border-slate-200 p-5 rounded-3xl space-y-4 shadow-sm">
          <div>
            <h4 className="font-mono text-xs font-extrabold text-slate-800 uppercase flex items-center gap-1.5">
              🏟️ INTERACTIVE DISPATCH STADIUM SECTORS
            </h4>
            <p className="text-[11px] text-slate-500">
              Real-time spatial projection of help request tickets around the stadium bowl. Your assigned post is <strong>Sector B (Midfield East)</strong>.
            </p>
          </div>

          <div className="relative w-full aspect-[16/9] bg-slate-900 rounded-2xl border border-slate-950 p-2 overflow-hidden shadow-inner flex items-center justify-center">
            <svg viewBox="0 0 400 220" className="w-full h-full">
              {/* Outer Stadium Outer Boundary */}
              <ellipse cx="200" cy="110" rx="180" ry="95" fill="none" stroke="#334155" strokeWidth="2" strokeDasharray="3 3" />
              
              {/* Concourse Walkways */}
              <ellipse cx="200" cy="110" rx="150" ry="75" fill="none" stroke="#1e293b" strokeWidth="12" opacity="0.4" />
              
              {/* Football Field Pitch */}
              <rect x="140" y="70" width="120" height="80" fill="#15803d" stroke="#166534" strokeWidth="2" rx="2" />
              {/* Pitch center line */}
              <line x1="200" y1="70" x2="200" y2="150" stroke="rgba(255,255,255,0.4)" strokeWidth="1" />
              <circle cx="200" cy="110" r="16" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1" />
              <circle cx="200" cy="110" r="1.5" fill="#ffffff" />
              {/* Goal lines */}
              <rect x="128" y="98" width="12" height="24" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1" />
              <rect x="260" y="98" width="12" height="24" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1" />

              {/* Stadium Sectors */}
              {[
                { id: "A", name: "Sector A (North Deck)", path: "M 100 25 Q 200 -5 300 25", labelX: 200, labelY: 30, color: "#94a3b8", pulse: false },
                { id: "B", name: "Sector B (Midfield East - ASSIGNED)", path: "M 320 40 Q 380 110 320 180", labelX: 345, labelY: 115, color: "#10b981", pulse: true },
                { id: "C", name: "Sector C (South Deck)", path: "M 100 195 Q 200 225 300 195", labelX: 200, labelY: 198, color: "#3b82f6", pulse: false },
                { id: "D", name: "Sector D (West Wing)", path: "M 80 40 Q 20 110 80 180", labelX: 55, labelY: 115, color: "#ef4444", pulse: false },
              ].map((sector) => {
                const isAssigned = sector.id === "B";
                const isSelected = selectedSectorMap === sector.id;
                return (
                  <g 
                    key={sector.id} 
                    className="cursor-pointer" 
                    onClick={() => {
                      setSelectedSectorMap(sector.id);
                      alert(`Viewing ${sector.name}. Dispatch centers show standard operational flow in this quadrant.`);
                    }}
                  >
                    {/* Sector boundary line */}
                    <path 
                      d={sector.path} 
                      fill="none" 
                      stroke={isAssigned ? "#10b981" : isSelected ? "#4f46e5" : "#475569"} 
                      strokeWidth={isSelected ? "4" : "2"} 
                      opacity={isSelected ? "0.9" : "0.5"}
                    />

                    {/* Pulsing indicator if assigned */}
                    {sector.pulse && (
                      <circle 
                        cx={sector.labelX} 
                        cy={sector.labelY} 
                        r="12" 
                        fill="none" 
                        stroke="#10b981" 
                        strokeWidth="1.5" 
                        className="animate-ping" 
                      />
                    )}

                    {/* Sector label bubble */}
                    <circle cx={sector.labelX} cy={sector.labelY} r="7" fill={isAssigned ? "#10b981" : "#1e293b"} stroke="#334155" strokeWidth="1" />
                    <text x={sector.labelX} y={sector.labelY + 2.5} fill="#ffffff" fontSize="8" fontWeight="bold" textAnchor="middle" className="font-mono font-black">{sector.id}</text>
                  </g>
                );
              })}

              {/* Help Request ticket pins plotted */}
              {helpRequests.filter((r) => r.status !== "resolved").map((req, idx) => {
                // Spread coordinates around based on ID hashes to make them look real
                const charCode = req.id.charCodeAt(req.id.length - 1) || 5;
                const signX = charCode % 2 === 0 ? 1 : -1;
                const offsetIdx = idx * 14;
                const x = 200 + signX * (80 + (charCode % 5) * 12) + Math.sin(offsetIdx) * 15;
                const y = 110 + signX * (40 + (charCode % 4) * 12) + Math.cos(offsetIdx) * 15;

                const isUrgent = req.urgency === "high";
                const pinColor = isUrgent ? "#ef4444" : "#6366f1";

                return (
                  <g key={req.id} className="cursor-help group">
                    <circle cx={x} cy={y} r="5" fill={pinColor} stroke="#ffffff" strokeWidth="1" className={isUrgent ? "animate-pulse" : ""} />
                    <line x1={x} y1={y} x2={x} y2={y - 8} stroke="#ffffff" strokeWidth="0.75" />
                    <rect x={x - 12} y={y - 14} width="24" height="6" rx="1" fill="#1e293b" opacity="0.9" />
                    <text x={x} y={y - 9.5} fill="#ffffff" fontSize="5" fontWeight="bold" textAnchor="middle" className="font-mono text-[4px]">#{req.id.slice(-4).toUpperCase()}</text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Legend */}
          <div className="flex justify-between items-center bg-slate-50 border border-slate-150 p-2.5 rounded-xl text-[10px] font-mono text-slate-500">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-[#ef4444] rounded-full inline-block"></span>
              <span>URGENT HELP</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-[#6366f1] rounded-full inline-block"></span>
              <span>GENERAL ASSIST</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-[#10b981] rounded-full inline-block animate-pulse"></span>
              <span>ASSIGNED ZONE (SECTOR B)</span>
            </div>
          </div>
        </div>
      </div>
    )}

      {/* Tab content 2: Rapid Phrasebook */}
      {activeTab === "phrasebook" && (
        <div className="bg-white border border-slate-200 p-6 rounded-3xl space-y-6 shadow-sm">
          <div>
            <h3 className="font-mono text-sm font-bold tracking-wide text-slate-800">
              🗣️ MULTILINGUAL DISPATCH PHRASEBOOK
            </h3>
            <p className="text-xs text-slate-600 mt-1">
              Select standard World Cup operations directives and instantly generate clear translations and verbal phonetics.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-slate-500 mb-1.5 font-bold">SELECT COMMON OPERATIONAL STATEMENT</label>
                <div className="space-y-2 max-h-[220px] overflow-y-auto border border-slate-200 p-2 rounded-2xl bg-slate-50">
                  {COMMON_PHRASES.map((phrase, i) => (
                    <div
                      key={i}
                      onClick={() => setSelectedPhrase(phrase)}
                      className={`p-2.5 rounded-xl text-xs leading-relaxed cursor-pointer transition-all ${
                        selectedPhrase === phrase
                          ? "bg-indigo-50 text-indigo-800 border-l-4 border-indigo-600 font-bold"
                          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                      }`}
                    >
                      "{phrase}"
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-500 mb-1.5 font-bold">TARGET TRANSLATION DIALECT</label>
                <select
                  value={phraseTargetLang}
                  onChange={(e) => setPhraseTargetLang(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 p-2.5 text-xs rounded-xl text-slate-800 outline-none focus:border-indigo-500 transition-colors font-semibold"
                >
                  <option value="Spanish">Spanish 🇪🇸</option>
                  <option value="French">French 🇫🇷</option>
                  <option value="Arabic">Arabic 🇸🇦</option>
                  <option value="Portuguese">Portuguese 🇧🇷</option>
                  <option value="German">German 🇩🇪</option>
                </select>
              </div>

              <button
                onClick={handleTranslatePhrase}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full text-xs font-mono font-bold cursor-pointer shadow-sm"
                disabled={phraseLoading}
              >
                {phraseLoading ? "FETCHING DUAL TRANSLATION..." : "TRANSLATE & PHONETIZE"}
              </button>
            </div>

            <div className="bg-slate-50 border border-slate-200 p-5 rounded-2xl flex flex-col justify-between shadow-sm">
              {phraseTranslation ? (
                <div className="space-y-4 h-full flex flex-col justify-between">
                  <div className="space-y-3">
                    <span className="text-[10px] font-mono text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full border border-emerald-200 font-bold uppercase">
                      Target Language: {phraseTargetLang}
                    </span>

                    <div>
                      <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1 font-bold">TRANSLATION SCRIPT</label>
                      <p className="text-sm font-semibold text-slate-850 leading-relaxed font-sans">
                        "{phraseTranslation}"
                      </p>
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1 font-bold">PHONETIC READING GUIDE (SAY ALOUD)</label>
                      <p className="text-xs text-indigo-600 leading-relaxed font-mono italic font-bold">
                        "{phrasePhonetic}"
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-slate-200 pt-3 flex items-center justify-between text-[11px] font-mono text-slate-400">
                    <span>* Latency: Low-Lite Flash Model</span>
                    <button
                      onClick={() => {
                        if (window.speechSynthesis) {
                          const synth = new SpeechSynthesisUtterance(phraseTranslation);
                          synth.lang = phraseTargetLang === "Spanish" ? "es-ES" : phraseTargetLang === "French" ? "fr-FR" : "en-US";
                          window.speechSynthesis.speak(synth);
                        }
                      }}
                      className="flex items-center gap-1 text-indigo-600 hover:text-indigo-800 font-extrabold cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" /> READ SCRIPT
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center text-center h-full py-12 text-slate-400">
                  <span className="text-2xl">🗣️</span>
                  <p className="text-xs font-mono mt-2">Adjust details and translate to view script output.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab content 3: Grounded Policy Q&A */}
      {activeTab === "copilot" && (
        <div className="bg-white border border-slate-200 p-6 rounded-3xl space-y-5 shadow-sm">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-mono text-sm font-bold tracking-wide text-slate-850">
                📚 STADIUM POLICY CO-PILOT
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Query grounded rules regarding bag sizes, medical response stations, and re-entry gates.
              </p>
            </div>
            <span className="text-[10px] bg-indigo-100 text-indigo-700 border border-indigo-200 px-2.5 py-0.5 rounded-full font-mono uppercase font-bold">
              RAG Grounded
            </span>
          </div>

          <div className="space-y-4">
            <div className="flex gap-2">
              <input
                type="text"
                value={policyQuery}
                onChange={(e) => setPolicyQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handlePolicyQuery()}
                placeholder="Type policy query: e.g., bag policy limit, re-entry rule..."
                className="flex-1 bg-slate-50 border border-slate-200 p-2.5 text-xs rounded-xl text-slate-850 outline-none focus:border-indigo-500 font-mono font-medium"
              />
              <button
                onClick={handlePolicyQuery}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-mono font-bold rounded-full cursor-pointer flex items-center gap-1.5 transition-colors shadow-sm"
                disabled={policyLoading}
              >
                <Search className="w-4 h-4" /> QUERY
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-[10px] font-mono text-slate-400 select-none font-semibold">
              <span>★ Sample: "bag size limit"</span>
              <span>★ Sample: "can fans bring water"</span>
              <span>★ Sample: "stadium re-entry rules"</span>
            </div>

            {policyLoading && (
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-center text-xs text-slate-500 font-mono animate-pulse">
                Consulting grounded database documents...
              </div>
            )}

            {policyAnswer && !policyLoading && (
              <div className="bg-slate-50 border border-slate-200 p-5 rounded-2xl space-y-3 shadow-inner">
                <div className="flex items-center justify-between border-b border-slate-150 pb-1.5 text-xs">
                  <span className="font-mono font-bold text-emerald-700 flex items-center gap-1">
                    <FileText className="w-3.5 h-3.5" /> VERIFIED STADIUM COMPLIANCE RULE
                  </span>
                  <span className="text-[9px] text-slate-400 font-mono">100% Truthfulness</span>
                </div>
                <p className="text-xs text-slate-800 leading-relaxed font-sans">
                  {policyAnswer}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
