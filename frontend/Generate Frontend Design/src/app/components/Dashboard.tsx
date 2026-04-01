import { useState } from "react";
import { useNavigate } from "react-router";
import { Upload, Video, Play, Shield, AlertTriangle, TrendingUp, Activity, Eye, Zap } from "lucide-react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { toast } from "sonner";

export function Dashboard() {
  const navigate = useNavigate();
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [liveStreamDialogOpen, setLiveStreamDialogOpen] = useState(false);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [streamUrl, setStreamUrl] = useState("");

  const handleVideoUpload = () => {
    if (!videoFile) {
      toast.error("Please select a video file");
      return;
    }
    toast.success("Video uploaded successfully!");
    setUploadDialogOpen(false);
    navigate("/analysis", { state: { type: "upload", file: videoFile } });
  };

  const handleLiveStream = () => {
    if (!streamUrl) {
      toast.error("Please enter a stream URL");
      return;
    }
    toast.success("Connected to live stream!");
    setLiveStreamDialogOpen(false);
    navigate("/analysis", { state: { type: "live", url: streamUrl } });
  };

  const features = [
    {
      icon: Shield,
      title: "AI Vehicle Detection",
      description: "Advanced computer vision model for real-time vehicle detection and classification",
      color: "from-blue-500 to-cyan-500",
    },
    {
      icon: AlertTriangle,
      title: "Violation Detection",
      description: "Automatic detection of traffic violations with instant alert notifications",
      color: "from-orange-500 to-red-500",
    },
    {
      icon: TrendingUp,
      title: "Analytics & Reports",
      description: "Comprehensive traffic analysis with detailed reports and insights",
      color: "from-purple-500 to-pink-500",
    },
    {
      icon: Activity,
      title: "Real-Time Monitoring",
      description: "Continuous monitoring of traffic flow and vehicle movements",
      color: "from-green-500 to-teal-500",
    },
    {
      icon: Eye,
      title: "Visual Insights",
      description: "Detailed visualizations and heatmaps for traffic patterns",
      color: "from-indigo-500 to-violet-500",
    },
    {
      icon: Zap,
      title: "Speed Analysis",
      description: "Automatic speed detection and analysis for traffic management",
      color: "from-red-500 to-orange-500",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Hero Section */}
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
          AI Traffic Monitoring System
        </h1>
        <p className="text-xl text-slate-600 max-w-3xl mx-auto">
          Intelligent traffic monitoring powered by computer vision. Detect vehicles, identify violations, and enhance road safety.
        </p>
      </div>

      {/* Action Cards */}
      <div className="grid md:grid-cols-2 gap-6 mb-16">
        <Card className="bg-white border-slate-200 hover:border-blue-400 hover:shadow-xl transition-all cursor-pointer group">
          <CardHeader>
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Upload className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-slate-900">Upload Video</CardTitle>
            <CardDescription className="text-slate-600">
              Upload a video file for AI-powered traffic analysis
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={() => setUploadDialogOpen(true)}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
            >
              <Upload className="w-4 h-4 mr-2" />
              Upload Video
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-white border-slate-200 hover:border-purple-400 hover:shadow-xl transition-all cursor-pointer group">
          <CardHeader>
            <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Video className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-slate-900">Connect Live Stream</CardTitle>
            <CardDescription className="text-slate-600">
              Connect to a live traffic camera feed for real-time monitoring
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={() => setLiveStreamDialogOpen(true)}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
            >
              <Play className="w-4 h-4 mr-2" />
              Connect Stream
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Features Section */}
      <div className="mb-16">
        <h2 className="text-3xl font-bold text-slate-900 text-center mb-8">Key Features</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <Card key={index} className="bg-white border-slate-200 hover:border-slate-300 hover:shadow-lg transition-all">
              <CardHeader>
                <div className={`w-14 h-14 bg-gradient-to-br ${feature.color} rounded-lg flex items-center justify-center mb-4`}>
                  <feature.icon className="w-7 h-7 text-white" />
                </div>
                <CardTitle className="text-slate-900 text-xl">{feature.title}</CardTitle>
                <CardDescription className="text-slate-600">
                  {feature.description}
                </CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
      <Card className="bg-gradient-to-br from-blue-600 to-purple-600 border-0 mb-8">
        <CardHeader>
          <CardTitle className="text-white text-2xl">🚀 Quick Start Guide</CardTitle>
        </CardHeader>
        <CardContent className="text-white space-y-2">
          <p><strong>1.</strong> Upload a traffic video or connect to a live stream</p>
          <p><strong>2.</strong> Watch real-time AI detection with bounding boxes</p>
          <p><strong>3.</strong> Monitor violations and accidents as they occur</p>
          <p><strong>4.</strong> Download comprehensive analysis reports (login required)</p>
          <p className="pt-2 text-sm text-blue-100">💡 Tip: Login to save your analysis history and access all features!</p>
        </CardContent>
      </Card>
      <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
        <DialogContent className="bg-white border-slate-200">
          <DialogHeader>
            <DialogTitle className="text-slate-900">Upload Video</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="video-upload" className="text-slate-700">Select Video File</Label>
              <Input
                id="video-upload"
                type="file"
                accept="video/*"
                onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
                className="bg-slate-50 border-slate-300 text-slate-900 mt-2"
              />
            </div>
            <Button onClick={handleVideoUpload} className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
              Start Analysis
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={liveStreamDialogOpen} onOpenChange={setLiveStreamDialogOpen}>
        <DialogContent className="bg-white border-slate-200">
          <DialogHeader>
            <DialogTitle className="text-slate-900">Connect Live Stream</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="stream-url" className="text-slate-700">Stream URL</Label>
              <Input
                id="stream-url"
                type="text"
                placeholder="rtsp://example.com/stream or http://..."
                value={streamUrl}
                onChange={(e) => setStreamUrl(e.target.value)}
                className="bg-slate-50 border-slate-300 text-slate-900 mt-2"
              />
            </div>
            <Button onClick={handleLiveStream} className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
              Connect Stream
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}