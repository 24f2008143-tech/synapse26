import React, { useState, useEffect } from "react";
import {
  Shield,
  Activity,
  Award,
  BookOpen,
  CheckCircle,
  HelpCircle,
  MapPin,
  RefreshCw,
  Search,
  Sparkles,
  Accessibility,
  Volume2,
  Lock,
  Globe,
  Bell,
  Sliders,
  Flag,
  Wifi
} from "lucide-react";
import { Venue, Gate, Zone, Match, Incident, HelpRequest, Broadcast } from "./types";
import FanApp from "./components/FanApp";
import VolunteerApp from "./components/VolunteerApp";
import StaffConsole from "./components/StaffConsole";

export default function App() {
  // Navigation & Role Tabs
  const [activeRole, setActiveRole] = useState<"fan" | "volunteer" | "staff">("fan");

  // Database lists
  const [venues, setVenues] = useState<Venue[]>([]);
  const [activeVenueId, setActiveVenueId] = useState<string>("v1");
  const [activeVenue, setActiveVenue] = useState<Venue | null>(null);

  // Live entity states
  const [gates, setGates] = useState<Gate[]>([]);
  const [zones, setZones] = useState<Zone[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [helpRequests, setHelpRequests] = useState<HelpRequest[]>([]);
  const [broadcasts, setBroadcasts] = useState<Broadcast[]>([]);

  // Ticker state
  const [tickerMessage, setTickerMessage] = useState<string>("WORLD CUP 2026: STADIUM SENSOR NETWORKS ONLINE");

  // Loading indicator
  const [dbLoading, setDbLoading] = useState<boolean>(true);
  const [systemAlertCount, setSystemAlertCount] = useState<number>(0);

  // Fetch all venues
  const loadVenues = async () => {
    try {
      const res = await fetch("/api/db/venues");
      const data = await res.json();
      setVenues(data);
      if (data.length > 0) {
        const defaultVenue = data.find((v: any) => v.id === activeVenueId) || data[0];
        setActiveVenue(defaultVenue);
      }
    } catch (e) {
      console.error("Error fetching venues", e);
    }
  };

  // Fetch state for active venue
  const loadLiveState = async (venueId: string) => {
    try {
      const res = await fetch(`/api/db/state?venueId=${venueId}`);
      const data = await res.json();
      setGates(data.gates || []);
      setZones(data.zones || []);
      setMatches(data.matches || []);
      setIncidents(data.incidents || []);
      setHelpRequests(data.helpRequests || []);
      setBroadcasts(data.broadcasts || []);

      // Calculate critical alerts
      const criticalCount = (data.incidents || []).filter((i: any) => i.status === "active").length;
      setSystemAlertCount(criticalCount);

      // Set rotating ticker message
      if (data.broadcasts && data.broadcasts.length > 0) {
        setTickerMessage(`ANNOUNCEMENT: ${data.broadcasts[0].original}`);
      } else if (criticalCount > 0) {
        setTickerMessage(`CRITICAL WARNING: ${data.incidents[0].description}`);
      } else {
        setTickerMessage(`WORLD CUP 2026: SYSTEM HEALTH NOMINAL FOR ${venueId.toUpperCase()}`);
      }
    } catch (e) {
      console.error("Error loading live state", e);
    } finally {
      setDbLoading(false);
    }
  };

  // Initial loads
  useEffect(() => {
    loadVenues();
  }, []);

  // Sync state for active venue and poll every 5 seconds for simulation drift
  useEffect(() => {
    if (activeVenueId) {
      loadLiveState(activeVenueId);
      const interval = setInterval(() => {
        loadLiveState(activeVenueId);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [activeVenueId]);

  // Handle active venue selection change
  const handleVenueChange = (venueId: string) => {
    setActiveVenueId(venueId);
    const item = venues.find((v) => v.id === venueId);
    if (item) setActiveVenue(item);
  };

  // Restore/Reset Database
  const handleResetDB = async () => {
    if (window.confirm("Are you sure you want to reset and re-seed the stadium databases to initial state?")) {
      try {
        const res = await fetch("/api/db/init", { method: "POST" });
        const data = await res.json();
        if (data.success) {
          alert("Stadium databases re-seeded successfully!");
          loadLiveState(activeVenueId);
        }
      } catch (err) {
        console.error(err);
      }
    }
  };

  return (
    <div 
      className="min-h-screen text-slate-900 flex flex-col justify-between selection:bg-indigo-500 selection:text-white relative"
      style={{
        backgroundImage: "linear-gradient(to bottom, rgba(248, 250, 252, 0.78), rgba(241, 245, 249, 0.84)), url('/src/assets/images/world_cup_stadium_hero_1783511044037.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundAttachment: "fixed"
      }}
    >
      {/* 1. Global Tactical Header */}
      <header className="bg-white border-b border-slate-200/80 sticky top-0 z-40 px-4 py-3 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          
          {/* Logo & Network state */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600 shadow-md shadow-indigo-100 flex items-center justify-center">
              <span className="text-white font-black text-lg font-mono">S26</span>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-sm font-extrabold tracking-wider font-mono text-slate-800">SYNAPSE 26</h1>
                <span className="flex items-center gap-1 text-[9px] text-emerald-700 font-mono bg-emerald-50 px-1.5 py-0.5 rounded-full border border-emerald-200">
                  <Wifi className="w-2.5 h-2.5 animate-pulse" /> NETWORK ONLINE
                </span>
              </div>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">
                FIFA World Cup Operations Portal
              </p>
            </div>
          </div>

          {/* Core Controls: Venue Select & DB Re-seed */}
          <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto justify-end">
            {/* Active Venue Selector */}
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-2xl px-3 py-1.5 text-xs shadow-sm">
              <MapPin className="w-4 h-4 text-indigo-600 shrink-0" />
              <select
                value={activeVenueId}
                onChange={(e) => handleVenueChange(e.target.value)}
                className="bg-transparent text-slate-700 outline-none pr-1 font-mono cursor-pointer font-semibold"
              >
                {venues.map((v) => (
                  <option key={v.id} value={v.id} className="bg-white text-slate-800">
                    {v.name} ({v.city})
                  </option>
                ))}
              </select>
            </div>

            {/* Simulated UTC Clock */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-mono text-slate-500 font-semibold shadow-sm">
              📅 <span>2026-07-08</span>
            </div>

            {/* Re-seed button */}
            <button
              onClick={handleResetDB}
              className="px-3.5 py-2 bg-slate-900 hover:bg-slate-850 text-[10px] font-mono text-white rounded-full cursor-pointer transition-all flex items-center gap-1 shadow-sm font-semibold"
              title="Reset Simulated Database State"
            >
              <RefreshCw className="w-3 h-3" /> RESET STATE
            </button>
          </div>

        </div>
      </header>

      {/* 2. Real-Time Alert Broadcast Ticker */}
      <div className="bg-indigo-50/60 border-b border-indigo-100/80 px-4 py-2 overflow-hidden">
        <div className="max-w-7xl mx-auto flex items-center gap-3">
          <span className="text-[9px] font-mono font-extrabold text-indigo-700 bg-indigo-100/80 px-2.5 py-1 rounded-full shrink-0 flex items-center gap-1 border border-indigo-200">
            <Bell className="w-2.5 h-2.5 animate-pulse" /> BROADCAST FEED
          </span>
          <div className="text-xs font-mono text-indigo-900 font-medium overflow-hidden text-ellipsis whitespace-nowrap animate-[marquee_20s_linear_infinite]">
            {tickerMessage}
          </div>
        </div>
      </div>

      {/* 3. Main Dashboard Workspace Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 space-y-6">
        
        {/* Switch Persona Tabs */}
        <div className="grid grid-cols-3 gap-2 p-1.5 bg-slate-100 rounded-3xl border border-slate-200 shadow-sm">
          <button
            onClick={() => setActiveRole("fan")}
            className={`py-3 rounded-2xl font-mono text-xs font-bold tracking-wider transition-all cursor-pointer ${
              activeRole === "fan"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-200"
                : "text-slate-500 hover:text-slate-800 hover:bg-slate-200/50"
            }`}
          >
            🎟️ FAN COMPANION
          </button>
          <button
            onClick={() => setActiveRole("volunteer")}
            className={`py-3 rounded-2xl font-mono text-xs font-bold tracking-wider transition-all cursor-pointer ${
              activeRole === "volunteer"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-200"
                : "text-slate-500 hover:text-slate-800 hover:bg-slate-200/50"
            }`}
          >
            🙋 VOLUNTEER OPS
          </button>
          <button
            onClick={() => setActiveRole("staff")}
            className={`py-3 rounded-2xl font-mono text-xs font-bold tracking-wider transition-all cursor-pointer ${
              activeRole === "staff"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-200"
                : "text-slate-500 hover:text-slate-800 hover:bg-slate-200/50"
            }`}
          >
            🏢 STAFF CONSOLE
          </button>
        </div>

        {/* Live Metrics Quick Glance Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 p-5 rounded-3xl shadow-sm hover:shadow-md transition-shadow">
            <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest font-extrabold block">VENUE NAME</span>
            <span className="text-sm font-black font-mono text-slate-800 mt-1 block truncate">
              {activeVenue ? activeVenue.name : "MetLife Stadium"}
            </span>
          </div>

          <div className="bg-white border border-slate-200 p-5 rounded-3xl shadow-sm hover:shadow-md transition-shadow">
            <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest font-extrabold block">STADIUM DENSITY</span>
            <span className="text-sm font-black font-mono text-amber-600 mt-1 block flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-amber-500" /> 
              {(zones.reduce((sum, z) => sum + z.currentDensityPct, 0) / Math.max(1, zones.length)).toFixed(0)}% Avg
            </span>
          </div>

          <div className="bg-white border border-slate-200 p-5 rounded-3xl shadow-sm hover:shadow-md transition-shadow">
            <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest font-extrabold block">ACTIVE THREAT EVENTS</span>
            <span className={`text-sm font-black font-mono mt-1 block ${systemAlertCount > 0 ? "text-rose-600 animate-pulse" : "text-slate-800"}`}>
              ⚠️ {systemAlertCount} Critical Alert{systemAlertCount !== 1 ? "s" : ""}
            </span>
          </div>

          <div className="bg-white border border-slate-200 p-5 rounded-3xl shadow-sm hover:shadow-md transition-shadow">
            <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest font-extrabold block">SUPPORT TICKETS</span>
            <span className="text-sm font-black font-mono text-sky-600 mt-1 block">
              🔧 {helpRequests.filter((h) => h.status !== "resolved").length} Active Dispatches
            </span>
          </div>
        </div>

        {/* Dynamic Applet Container */}
        <div className="bg-white border border-slate-200 rounded-3xl p-4 md:p-6 shadow-sm min-h-[460px] relative">
          {dbLoading ? (
            <div className="absolute inset-0 bg-white/80 rounded-3xl flex flex-col items-center justify-center space-y-2.5">
              <div className="w-8 h-8 border-t-2 border-indigo-600 rounded-full animate-spin"></div>
              <span className="text-xs font-mono text-slate-500">Loading live operational databases...</span>
            </div>
          ) : activeVenue ? (
            <>
              {activeRole === "fan" && (
                <FanApp
                  venue={activeVenue}
                  gates={gates}
                  zones={zones}
                  broadcasts={broadcasts}
                  onRefresh={() => loadLiveState(activeVenueId)}
                />
              )}
              {activeRole === "volunteer" && (
                <VolunteerApp
                  venue={activeVenue}
                  helpRequests={helpRequests}
                  onRefresh={() => loadLiveState(activeVenueId)}
                />
              )}
              {activeRole === "staff" && (
                <StaffConsole
                  venue={activeVenue}
                  gates={gates}
                  zones={zones}
                  incidents={incidents}
                  helpRequests={helpRequests}
                  broadcasts={broadcasts}
                  onRefresh={() => loadLiveState(activeVenueId)}
                />
              )}
            </>
          ) : (
            <div className="text-center text-slate-400 py-12">No active venue operational state.</div>
          )}
        </div>

      </main>

      {/* 4. Tactical Footer Info */}
      <footer className="bg-white border-t border-slate-200 py-5 px-4 text-center text-[10px] font-mono text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2">
          <span>SYSTEM VERSION: V4.1.26 - TOURNAMENT RUNTIME</span>
          <span>© FIFA WORLD CUP 2026 - SYNA-OPS INTEGRATION</span>
        </div>
      </footer>
    </div>
  );
}
