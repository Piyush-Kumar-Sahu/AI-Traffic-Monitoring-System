import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Users, FileText, Download, Shield, Activity } from "lucide-react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { ScrollArea } from "./ui/scroll-area";
import { Badge } from "./ui/badge";
import { toast } from "sonner";
import { API } from "../../api/api";

interface UserData {
  id:         number;
  name:       string;
  email:      string;
  role:       string;
  is_verified: boolean;
  reports: {
    id:           number;
    media_id:     number;
    created_at:   string | null;
    download_url: string;
  }[];
}

interface Stats {
  users:          number;
  verified_users: number;
  logs:           number;
  reports:        number;
}

export function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats]   = useState<Stats | null>(null);
  const [users, setUsers]   = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const currentUser = localStorage.getItem("user");

    if (!currentUser) {
      toast.error("Please login to access admin dashboard");
      navigate("/login");
      return;
    }

    const user = JSON.parse(currentUser);
    if (user.role !== "admin") {
      toast.error("Access denied. Admin privileges required.");
      navigate("/");
      return;
    }

    const fetchData = async () => {
      try {
        const [statsRes, usersRes] = await Promise.all([
          fetch(API.adminDashboard, { credentials: "include" }),
          fetch(API.adminUsers,     { credentials: "include" }),
        ]);

        if (statsRes.status === 403 || usersRes.status === 403) {
          toast.error("Access denied");
          navigate("/");
          return;
        }

        const statsData = await statsRes.json();
        const usersData = await usersRes.json();

        setStats(statsData);
        setUsers(usersData);
      } catch {
        toast.error("Could not load admin data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate]);

  const handleDownloadReport = (downloadUrl: string) => {
    window.open(downloadUrl, "_blank");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <Activity className="w-10 h-10 text-purple-500 mx-auto mb-3 animate-pulse" />
          <p className="text-slate-400">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const allReports = users.flatMap((u) =>
    u.reports.map((r) => ({ ...r, userName: u.name, userEmail: u.email }))
  ).sort((a, b) => new Date(b.created_at ?? 0).getTime() - new Date(a.created_at ?? 0).getTime());

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg flex items-center justify-center">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
        </div>
        <p className="text-slate-400">Manage users and monitor system activity</p>
      </div>

      {/* Stats */}
      <div className="grid md:grid-cols-4 gap-6 mb-8">
        <Card className="bg-slate-800/50 border-slate-700">
          <CardHeader><CardTitle className="text-slate-400 text-sm">Total Users</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <Users className="w-8 h-8 text-blue-400" />
              <span className="text-3xl font-bold text-white">{stats?.users ?? 0}</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-800/50 border-slate-700">
          <CardHeader><CardTitle className="text-slate-400 text-sm">Verified Users</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <Users className="w-8 h-8 text-green-400" />
              <span className="text-3xl font-bold text-white">{stats?.verified_users ?? 0}</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-800/50 border-slate-700">
          <CardHeader><CardTitle className="text-slate-400 text-sm">Detection Logs</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <Activity className="w-8 h-8 text-yellow-400" />
              <span className="text-3xl font-bold text-white">{stats?.logs ?? 0}</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-800/50 border-slate-700">
          <CardHeader><CardTitle className="text-slate-400 text-sm">Total Reports</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <FileText className="w-8 h-8 text-purple-400" />
              <span className="text-3xl font-bold text-white">{stats?.reports ?? 0}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Users List */}
      <Card className="bg-slate-800/50 border-slate-700 mb-8">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Users className="w-5 h-5" />
            Registered Users ({users.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {users.length === 0 ? (
            <div className="text-center py-8">
              <Users className="w-16 h-16 text-slate-600 mx-auto mb-4" />
              <p className="text-slate-400">No users registered yet</p>
            </div>
          ) : (
            <ScrollArea className="h-64">
              <div className="space-y-3">
                {users.map((user) => (
                  <div key={user.id} className="bg-slate-900/50 p-4 rounded-lg border border-slate-700 hover:border-slate-600 transition-colors">
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="text-white font-semibold">{user.name}</h3>
                        <p className="text-slate-400 text-sm">{user.email}</p>
                        <p className="text-slate-500 text-xs mt-1">{user.reports.length} report(s)</p>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <Badge className={user.role === "admin" ? "bg-purple-600" : "bg-blue-600"}>
                          {user.role}
                        </Badge>
                        {user.is_verified
                          ? <Badge className="bg-green-700 text-xs">Verified</Badge>
                          : <Badge className="bg-red-700 text-xs">Unverified</Badge>
                        }
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>

      <Card className="bg-slate-800/50 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <FileText className="w-5 h-5" />
            All System Reports ({allReports.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {allReports.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="w-16 h-16 text-slate-600 mx-auto mb-4" />
              <p className="text-slate-400">No reports generated yet</p>
            </div>
          ) : (
            <ScrollArea className="h-96">
              <div className="space-y-4">
                {allReports.map((report, index) => (
                  <div key={report.id} className="bg-slate-900/50 p-4 rounded-lg border border-slate-700 hover:border-slate-600 transition-colors">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-white font-semibold mb-1">Report #{allReports.length - index}</h3>
                        <p className="text-slate-400 text-sm">User: {report.userName} ({report.userEmail})</p>
                        <p className="text-slate-500 text-xs mt-1">
                          {report.created_at ? new Date(report.created_at).toLocaleString() : "Unknown date"}
                        </p>
                      </div>
                      <Button
                        onClick={() => handleDownloadReport(report.download_url)}
                        size="sm"
                        className="bg-purple-600 hover:bg-purple-700"
                      >
                        <Download className="w-4 h-4 mr-2" />
                        Download
                      </Button>
                    </div>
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