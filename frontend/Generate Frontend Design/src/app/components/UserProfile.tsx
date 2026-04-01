import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { User, Download, FileText, Calendar, Activity } from "lucide-react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { ScrollArea } from "./ui/scroll-area";
import { Badge } from "./ui/badge";
import { toast } from "sonner";
import { API } from "../../api/api";

interface Report {
  report_id:    number;
  media_id:     number;
  download_url: string;
  created_at:   string | null;
}

interface ProfileData {
  user: {
    id:       number;
    name:     string;
    username: string;
    role:     string;
    created_at: string;
  };
  stats: {
    total_usage:   number;
    total_reports: number;
  };
  reports: Report[];
}

export function UserProfile() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      toast.error("Please login first");
      navigate("/login");
      return;
    }

    fetch(API.profile, { credentials: "include" })
      .then(async (res) => {
        if (res.status === 401) {
          toast.error("Session expired. Please login again.");
          navigate("/login");
          return null;
        }
        if (!res.ok) throw new Error("Failed to fetch profile");
        return res.json();
      })
      .then((data) => {
        if (data) setProfile(data);
      })
      .catch(() => toast.error("Could not load profile"))
      .finally(() => setLoading(false));
  }, [navigate]);

  const handleDownload = (report: Report) => {
    window.open(report.download_url, "_blank");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <Activity className="w-10 h-10 text-blue-500 mx-auto mb-3 animate-pulse" />
          <p className="text-slate-500">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!profile) return null;

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">

      <Card className="bg-slate-800/50 border-slate-700 mb-8">
        <CardHeader>
          <CardTitle className="text-white text-2xl">User Profile</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 mb-6">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <User className="w-10 h-10 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">{profile.user.name}</h2>
              <p className="text-slate-400">@{profile.user.username}</p>
              <Badge className="mt-2 bg-blue-600">{profile.user.role}</Badge>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700 text-center">
              <p className="text-slate-400 text-sm">Total Uploads</p>
              <p className="text-2xl font-bold text-white">{profile.stats.total_usage}</p>
            </div>
            <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700 text-center">
              <p className="text-slate-400 text-sm">Total Reports</p>
              <p className="text-2xl font-bold text-white">{profile.stats.total_reports}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-slate-800/50 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <FileText className="w-5 h-5" />
            My Reports ({profile.reports.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {profile.reports.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="w-16 h-16 text-slate-600 mx-auto mb-4" />
              <p className="text-slate-400 text-lg">No reports yet</p>
              <p className="text-slate-500 text-sm">Run a video analysis to generate reports</p>
            </div>
          ) : (
            <ScrollArea className="h-96">
              <div className="space-y-3">
                {[...profile.reports]
                  .sort((a, b) => new Date(b.created_at ?? 0).getTime() - new Date(a.created_at ?? 0).getTime())
                  .map((report, index) => (
                    <div
                      key={report.report_id}
                      className="flex justify-between items-center bg-slate-900 p-4 rounded-lg border border-slate-700 hover:border-slate-500 transition"
                    >
                      <div className="flex flex-col gap-1">
                        <span className="text-white font-medium">
                          Report #{profile.reports.length - index}
                        </span>
                        <span className="text-sm text-slate-400 flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {report.created_at
                            ? new Date(report.created_at).toLocaleString()
                            : "Unknown date"}
                        </span>
                        <span className="text-xs text-slate-500">
                          Media ID: {report.media_id}
                        </span>
                      </div>

                      <Button
                        onClick={() => handleDownload(report)}
                        size="sm"
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        <Download className="w-4 h-4 mr-2" />
                        Download
                      </Button>
                    </div>
                  ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    </div>
  );
}