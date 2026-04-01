import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import { Download, AlertTriangle, Activity, Upload, Wifi, StopCircle } from "lucide-react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { ScrollArea } from "./ui/scroll-area";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { toast } from "sonner";
import { API } from "../../api/api";

interface Detection {
  id: number;
  type: string;
  plate: string;
  speed: number;
  time: string;
}

interface Violation {
  vehicle_id: number;
  type: string;
  speed?: number;
}

interface AccidentLog {
  id: number;
  timestamp: string;
}

interface Summary {
  total_vehicles: number;
  total_violations: number;
  total_accidents: number;
  media_id: number;
}

type Step = "input" | "uploading" | "analyzing" | "done";

export function VideoAnalysis() {
  const navigate = useNavigate();

  const [step, setStep] = useState<Step>("input");
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [streamUrl, setStreamUrl] = useState("");
  const [mediaId, setMediaId] = useState<number | null>(null);

  const [originalFrame, setOriginalFrame]   = useState<string | null>(null);
  const [processedFrame, setProcessedFrame] = useState<string | null>(null);

  const [detections, setDetections] = useState<Detection[]>([]);
  const [violations, setViolations] = useState<Violation[]>([]);
  const [accidents, setAccidents]   = useState<AccidentLog[]>([]);
  const [summary, setSummary]       = useState<Summary | null>(null);

  const esRef = useRef<EventSource | null>(null);
  const user  = JSON.parse(localStorage.getItem("user") || "null");

  useEffect(() => {
    if (!user) {
      toast.error("Please login first");
      navigate("/login");
    }
    return () => { esRef.current?.close(); };
  }, []);

  const handleStart = async () => {
    if (!videoFile && !streamUrl.trim()) {
      toast.error("Please select a video file or enter a stream URL");
      return;
    }
    if (videoFile) {
      await uploadAndStream();
    } else {
      openSSE(null, streamUrl.trim(), null);
    }
  };

  const uploadAndStream = async () => {
    setStep("uploading");
    toast.info("Uploading video...");

    const formData = new FormData();
    formData.append("file", videoFile!);

    try {
      const res  = await fetch("/api/stream/upload", { method: "POST", credentials: "include", body: formData });
      const data = await res.json();
      if (!res.ok) { toast.error(data.error || "Upload failed"); setStep("input"); return; }
      toast.success("Upload successful! Starting analysis...");
      openSSE(data.file_url, null, null);
    } catch {
      toast.error("Could not upload file");
      setStep("input");
    }
  };

  const openSSE = (videoPath: string | null, streamUrlVal: string | null, mid: number | null) => {
    setStep("analyzing");
    setMediaId(mid);
    setDetections([]);
    setViolations([]);
    setAccidents([]);
    setSummary(null);
    setOriginalFrame(null);
    setProcessedFrame(null);

    const params = new URLSearchParams();
    if (videoPath)    params.set("video", videoPath);
    if (streamUrlVal) params.set("stream_url", streamUrlVal);

    const es = new EventSource(`${API.liveStream}?${params.toString()}`);
    esRef.current = es;

    es.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        if (data.summary === true) {
          setSummary({
            total_vehicles:   data.total_vehicles,
            total_violations: data.total_violations,
            total_accidents:  data.total_accidents,
            media_id:         data.media_id,
          });
          setMediaId(data.media_id);
          setStep("done");
          es.close();
          toast.success("Analysis complete!");
          return;
        }

        if (data.original_frame)  setOriginalFrame(data.original_frame);
        if (data.processed_frame) setProcessedFrame(data.processed_frame);

        if (Array.isArray(data.vehicles) && data.vehicles.length > 0) {
          const newDetections: Detection[] = data.vehicles.map((v: any) => ({
            id:    v.id,
            type:  v.type,
            plate: v.plate || "N/A",
            speed: v.speed,          
            time:  new Date().toLocaleTimeString(),
          }));
          setDetections((prev) => [...newDetections, ...prev].slice(0, 50));
        }

        if (Array.isArray(data.violations) && data.violations.length > 0) {
          setViolations((prev) => [...data.violations, ...prev].slice(0, 20));
          data.violations.forEach((v: any) => toast.error(`Violation: ${v.type}`));
        }

        if (data.accident === true) {
          setAccidents((prev) => [
            { id: Date.now(), timestamp: new Date().toLocaleTimeString() },
            ...prev,
          ].slice(0, 10));
          toast.error("Accident Detected!", { duration: 5000 });
        }

      } catch { /* ignore malformed events */ }
    };

    es.onerror = () => {
      setStep("done");
      es.close();
    };
  };

  const handleStop = () => {
    esRef.current?.close();
    setStep("done");
    toast.success("Stream stopped");
  };

  const handleDownloadReport = async () => {
    const mid = mediaId ?? summary?.media_id;
    if (!mid) { toast.error("No media ID available"); return; }

    try {
      const res  = await fetch(API.analyze, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          media_id:   mid,
          vehicles:   summary?.total_vehicles  ?? detections.length,
          violations: summary?.total_violations ?? violations.length,
          accidents:  summary?.total_accidents  ?? accidents.length,
        }),
      });
      const data = await res.json();
      if (!res.ok) { toast.error(data.error || "Failed to save report"); return; }
      window.open(API.downloadReport(user.id, mid), "_blank");
      toast.success("Report saved!");
    } catch {
      toast.error("Could not connect to server");
    }
  };

  const handleReset = () => {
    esRef.current?.close();
    setStep("input");
    setVideoFile(null);
    setStreamUrl("");
    setMediaId(null);
    setDetections([]);
    setViolations([]);
    setAccidents([]);
    setSummary(null);
    setOriginalFrame(null);
    setProcessedFrame(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Video Analysis</h1>
          <div className="flex items-center gap-2">
            {step === "uploading"  && <Badge className="bg-yellow-500">Uploading...</Badge>}
            {step === "analyzing"  && <Badge className="bg-green-600"><Activity className="w-3 h-3 mr-1 animate-pulse" />Analyzing...</Badge>}
            {step === "done"       && <Badge className="bg-blue-600">Analysis Complete</Badge>}
          </div>
        </div>
        <div className="flex gap-2">
          {step === "analyzing" && (
            <Button onClick={handleStop} variant="destructive">
              <StopCircle className="w-4 h-4 mr-2" />Stop
            </Button>
          )}
          {step === "done" && (
            <>
              <Button onClick={handleReset} variant="outline">New Analysis</Button>
              <Button
                onClick={handleDownloadReport}
                disabled={!mediaId && !summary?.media_id}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
              >
                <Download className="w-4 h-4 mr-2" />Download Report
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Input form */}
      {step === "input" && (
        <Card className="bg-white border-slate-200 shadow-lg mb-6">
          <CardHeader><CardTitle className="text-slate-900">Start Analysis</CardTitle></CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label className="text-slate-700 font-medium">
                <Upload className="w-4 h-4 inline mr-2" />Upload Video File
              </Label>
              <Input
                type="file" accept="video/*"
                onChange={(e) => { setVideoFile(e.target.files?.[0] || null); setStreamUrl(""); }}
                className="bg-slate-50 border-slate-300"
              />
              {videoFile && <p className="text-sm text-green-600">Selected: {videoFile.name}</p>}
            </div>

            <div className="text-center text-slate-400 font-medium">— OR —</div>

            <div className="space-y-2">
              <Label className="text-slate-700 font-medium">
                <Wifi className="w-4 h-4 inline mr-2" />Live Stream URL (RTSP / HTTP)
              </Label>
              <Input
                type="text" placeholder="rtsp://192.168.1.1:554/stream"
                value={streamUrl}
                onChange={(e) => { setStreamUrl(e.target.value); setVideoFile(null); }}
                className="bg-slate-50 border-slate-300 text-slate-900"
              />
            </div>

            <Button onClick={handleStart} className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700">
              <Activity className="w-4 h-4 mr-2" />Start Analysis
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Uploading state */}
      {step === "uploading" && (
        <Card className="bg-yellow-50 border-yellow-200 shadow-lg mb-6">
          <CardContent className="py-12 text-center">
            <Activity className="w-12 h-12 text-yellow-500 mx-auto mb-4 animate-pulse" />
            <p className="text-lg font-medium text-yellow-800">Uploading video to server...</p>
          </CardContent>
        </Card>
      )}

      {/* ── VIDEO PANELS — shown during analysis and after ── */}
      {(step === "analyzing" || step === "done") && (
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          {/* Original video */}
          <Card className="bg-white border-slate-200 shadow-lg">
            <CardHeader><CardTitle className="text-slate-900">Original Video</CardTitle></CardHeader>
            <CardContent>
              <div className="aspect-video bg-slate-900 rounded-lg overflow-hidden flex items-center justify-center">
                {originalFrame ? (
                  <img
                    src={`data:image/jpeg;base64,${originalFrame}`}
                    alt="Original frame"
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="text-center text-slate-400">
                    <Activity className="w-10 h-10 mx-auto mb-2 animate-pulse" />
                    <p className="text-sm">Waiting for video...</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* AI processed video */}
          <Card className="bg-white border-slate-200 shadow-lg">
            <CardHeader><CardTitle className="text-slate-900">AI Detection Feed</CardTitle></CardHeader>
            <CardContent>
              <div className="aspect-video bg-slate-900 rounded-lg overflow-hidden flex items-center justify-center">
                {processedFrame ? (
                  <img
                    src={`data:image/jpeg;base64,${processedFrame}`}
                    alt="AI detection frame"
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="text-center text-slate-400">
                    <Activity className="w-10 h-10 mx-auto mb-2 animate-pulse" />
                    <p className="text-sm">Processing frames...</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Summary */}
      {summary && (
        <Card className="bg-green-50 border-green-300 shadow-lg mb-6">
          <CardHeader><CardTitle className="text-green-800">Analysis Summary</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-white p-4 rounded-lg border border-green-200 text-center">
                <p className="text-slate-500 text-sm">Total Vehicles</p>
                <p className="text-2xl font-bold text-slate-900">{summary.total_vehicles}</p>
              </div>
              <div className="bg-white p-4 rounded-lg border border-orange-200 text-center">
                <p className="text-slate-500 text-sm">Violations</p>
                <p className="text-2xl font-bold text-orange-600">{summary.total_violations}</p>
              </div>
              <div className="bg-white p-4 rounded-lg border border-red-200 text-center">
                <p className="text-slate-500 text-sm">Accidents</p>
                <p className="text-2xl font-bold text-red-600">{summary.total_accidents}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Detection log */}
      {(step === "analyzing" || step === "done") && (
        <Card className="bg-white border-slate-200 shadow-lg mb-6">
          <CardHeader>
            <CardTitle className="text-slate-900">
              Real-Time Detection Log
              <span className="ml-2 text-sm font-normal text-slate-500">({detections.length} vehicles)</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-64">
              <div className="space-y-2">
                {detections.length === 0 ? (
                  <p className="text-slate-500 text-center py-8">Waiting for detections...</p>
                ) : (
                  detections.map((d, i) => (
                    <div key={`${d.id}-${i}`} className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                        <div><span className="text-slate-500">Type:</span> <span className="font-medium capitalize">{d.type}</span></div>
                        <div><span className="text-slate-500">Plate:</span> <span className="font-mono">{d.plate}</span></div>
                        {/* FIX: speed rounded to 2 decimal places */}
                        <div><span className="text-slate-500">Speed:</span> {Number(d.speed).toFixed(2)} km/h</div>
                        <div><span className="text-slate-500">Time:</span> {d.time}</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}

      {/* Violations */}
      {violations.length > 0 && (
        <Card className="bg-white border-orange-300 shadow-lg mb-6">
          <CardHeader>
            <CardTitle className="text-slate-900 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-orange-600" />
              Violations ({violations.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-48">
              <div className="space-y-3">
                {violations.map((v, i) => (
                  <div key={i} className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                    <div className="grid md:grid-cols-3 gap-4 text-sm">
                      <div><p className="text-slate-500">Type</p><p className="font-semibold">{v.type}</p></div>
                      <div><p className="text-slate-500">Vehicle ID</p><p className="font-mono">#{v.vehicle_id}</p></div>
                      <div><p className="text-slate-500">Fine</p><p className="font-semibold text-red-600">₹1000</p></div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}

      {/* Accidents */}
      {accidents.length > 0 && (
        <Card className="bg-white border-red-300 shadow-lg">
          <CardHeader>
            <CardTitle className="text-slate-900 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              Accident Alerts ({accidents.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {accidents.map((a) => (
                <div key={a.id} className="bg-red-50 p-4 rounded-lg border border-red-200">
                  <h3 className="text-lg font-bold text-red-600 mb-1">Accident Detected!</h3>
                  <p className="text-slate-600 text-sm mb-3">Detected at {a.timestamp}</p>
                  <div className="flex gap-2">
                    <Badge className="bg-green-600">✓ Ambulance notified</Badge>
                    <Badge className="bg-green-600">✓ Police notified</Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

    </div>
  );
}