import { useState, useEffect } from "react";
import { Github, Linkedin, Code, FileText } from "lucide-react";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { Badge } from "./ui/badge";
import { API } from "../../api/api";

interface DeveloperData {
  name: string;
  role: string;
  education: string;
  university: string;
  description: string;
  image: string;
  resume: string;
  github: string;
  linkedin: string;
  portfolio: string;
  skills: string[];
}

const FALLBACK: DeveloperData = {
  name:        "Piyush Kumar Sahu",
  role:        "AI/ML Engineer",
  education:   "B.Tech in Computer Science",
  university:  "Institute of Advanced Research, Gandhinagar",
  description: "Passionate about building AI-based real-world systems like traffic monitoring, computer vision, and full stack applications.",
  image:       "/media/photo.jpeg",
  resume:      "/media/resume.pdf",
  github:      "https://github.com/Piyush-Kumar-Sahu",
  linkedin:    "https://www.linkedin.com/in/piyush-kumar-sahu-python",
  portfolio:      "https://piyush-kumar-sahu-portfolio.onrender.com/",
  skills:      ["Python", "LLMs", "Machine Learning", "Deep Learning", "Computer Vision", "Flask", "Django", "React", "SQL", "NLP","GAN AI", "Agentic AI"],
};

export function Developers() {
  const [showDetailedProfile, setShowDetailedProfile] = useState(false);
  const [developer, setDeveloper] = useState<DeveloperData>(FALLBACK);

  useEffect(() => {
    fetch(API.developer)
      .then((res) => res.ok ? res.json() : null)
      .then((data) => { if (data) setDeveloper(data); })
      .catch(() => {}); // silently use fallback on error
  }, []);

  const imageSrc = developer.image || FALLBACK.image;

  const resumeSrc = developer.resume || FALLBACK.resume;

  const handleViewResume = () => {
    window.open(resumeSrc, "_blank");
  };

  const handleDownloadResume = () => {
    const a = document.createElement("a");
    a.href = resumeSrc;
    a.download = "Piyush_Kumar_Sahu_Resume.pdf";
    a.click();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-16">
        <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <Code className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">Meet the Developer</h1>
        <p className="text-xl text-slate-600 max-w-3xl mx-auto">
          The brilliant mind behind the AI Traffic Monitoring System
        </p>
      </div>
      <div className="max-w-3xl mx-auto">
        <Card className="bg-white border-slate-200 hover:border-slate-300 hover:shadow-2xl transition-all">
          <CardContent className="p-8">
            <div className="mb-6 relative overflow-hidden rounded-2xl bg-slate-100" style={{ height: "320px" }}>
              <img
                src={imageSrc}
                alt={developer.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent pointer-events-none" />
            </div>
            <div className="mb-6">
              <h2 className="text-3xl font-bold text-slate-900 mb-2">{developer.name}</h2>
              <p className="text-purple-600 font-semibold text-lg mb-2">{developer.role}</p>
              <p className="text-slate-600 mb-1">🎓 {developer.education}</p>
              <p className="text-slate-500 text-sm mb-4">{developer.university}</p>
              <p className="text-slate-700 leading-relaxed">{developer.description}</p>
            </div>
            <div className="grid grid-cols-3 gap-3 mb-6">
              <a href={developer.github} target="_blank" rel="noopener noreferrer">
                <Button variant="outline" size="sm" className="w-full bg-slate-50 border-slate-300 hover:bg-slate-100 text-slate-900">
                  <Github className="w-4 h-4 mr-2" />GitHub
                </Button>
              </a>
              <a href={developer.linkedin} target="_blank" rel="noopener noreferrer">
                <Button variant="outline" size="sm" className="w-full bg-slate-50 border-slate-300 hover:bg-slate-100 text-slate-900">
                  <Linkedin className="w-4 h-4 mr-2" />LinkedIn
                </Button>
              </a>
              <a href={developer.portfolio} target="_blank" rel="noopener noreferrer">
                <Button variant="outline" size="sm" className="w-full bg-slate-50 border-slate-300 hover:bg-slate-100 text-slate-900">
                  <Code className="w-4 h-4 mr-2" />portfolio
                </Button>
              </a>
            </div>

            <Button
              onClick={() => setShowDetailedProfile(true)}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              size="lg"
            >
              View More Details
            </Button>
          </CardContent>
        </Card>
      </div>
      <Dialog open={showDetailedProfile} onOpenChange={setShowDetailedProfile}>
        <DialogContent className="bg-white border-slate-200 max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl text-slate-900 flex items-center gap-2">
              <Code className="w-6 h-6 text-purple-600" />
              Detailed Profile
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-6 py-4">
            <div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">{developer.name}</h3>
              <p className="text-purple-600 font-semibold mb-1">{developer.role}</p>
              <p className="text-slate-600">📚 {developer.education}</p>
              <p className="text-slate-600">🏛️ {developer.university}</p>
            </div>
            <div>
              <h4 className="text-lg font-semibold text-slate-900 mb-3">Skills & Technologies</h4>
              <div className="flex flex-wrap gap-2">
                {developer.skills.map((skill, index) => (
                  <Badge key={index} className="bg-blue-100 text-blue-700 hover:bg-blue-200 border-blue-200">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
            <div className="pt-4 border-t border-slate-200">
              <h4 className="text-lg font-semibold text-slate-900 mb-3">Resume</h4>
              <div className="flex gap-3">
                <Button
                  onClick={handleViewResume}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                >
                  <FileText className="w-4 h-4 mr-2" />
                  View Resume (PDF)
                </Button>
                <Button onClick={handleDownloadResume} variant="outline" className="border-slate-300">
                  <FileText className="w-4 h-4 mr-2" />
                  Download Resume
                </Button>
              </div>
            </div>
            <div className="pt-4 border-t border-slate-200">
              <h4 className="text-lg font-semibold text-slate-900 mb-3">Connect</h4>
              <div className="flex gap-3">
                <a href={developer.github} target="_blank" rel="noopener noreferrer" className="flex-1">
                  <Button variant="outline" className="w-full border-slate-300">
                    <Github className="w-4 h-4 mr-2" />GitHub
                  </Button>
                </a>
                <a href={developer.linkedin} target="_blank" rel="noopener noreferrer" className="flex-1">
                  <Button variant="outline" className="w-full border-slate-300">
                    <Linkedin className="w-4 h-4 mr-2" />LinkedIn
                  </Button>
                </a>
                <a href={developer.portfolio} target="_blank" rel="noopener noreferrer" className="flex-1">
                  <Button variant="outline" className="w-full border-slate-300">
                    <Code className="w-4 h-4 mr-2" />portfolio
                  </Button>
                </a>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}