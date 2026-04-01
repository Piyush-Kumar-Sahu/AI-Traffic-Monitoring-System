import { Shield, Eye, AlertTriangle, TrendingUp, Cpu, Camera } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";

export function About() {
  const features = [
    {
      icon: Cpu,
      title: "AI-Powered Vehicle Detection",
      description: "Our advanced computer vision model utilizes deep learning algorithms to detect and classify various types of vehicles in real-time with high accuracy.",
    },
    {
      icon: Camera,
      title: "Night Visibility Enhancement",
      description: "Specialized image processing techniques enhance visibility in low-light conditions, ensuring 24/7 reliable traffic monitoring even during nighttime.",
    },
    {
      icon: AlertTriangle,
      title: "Violation Detection System",
      description: "Automatically identifies traffic rule violations including red light violations, speeding, wrong lane usage, and more, with instant alert generation.",
    },
    {
      icon: Shield,
      title: "Accident Detection & Response",
      description: "Real-time accident detection system that immediately alerts emergency services including ambulances and police for rapid response.",
    },
    {
      icon: TrendingUp,
      title: "Email Sending & Alert System",
      description: "Automated email notifications sent to vehicle owners for violations and instant alerts to emergency services during accidents.",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Hero Section */}
      <div className="text-center mb-16">
        <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <Eye className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
          About AI Traffic Monitoring System
        </h1>
        <p className="text-xl text-slate-600 max-w-3xl mx-auto">
          Revolutionizing road safety through intelligent computer vision and real-time traffic analysis
        </p>
      </div>

      {/* Mission Statement */}
      <Card className="bg-white border-slate-200 shadow-lg mb-12">
        <CardContent className="p-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">Our Mission</h2>
          <p className="text-slate-700 text-lg leading-relaxed">
            The AI Traffic Monitoring System is designed to enhance road safety and improve traffic management 
            through cutting-edge computer vision technology. Our system analyzes traffic patterns, detects 
            violations, and responds to emergencies in real-time, making roads safer for everyone.
          </p>
        </CardContent>
      </Card>

      {/* Features Grid */}
      <div className="mb-12">
        <h2 className="text-3xl font-bold text-slate-900 text-center mb-8">Core Capabilities</h2>
        <div className="grid md:grid-cols-2 gap-6">
          {features.map((feature, index) => (
            <Card key={index} className="bg-white border-slate-200 hover:border-slate-300 hover:shadow-lg transition-all">
              <CardHeader>
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
                    <feature.icon className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-slate-900 text-xl mb-2">{feature.title}</CardTitle>
                    <p className="text-slate-600">{feature.description}</p>
                  </div>
                </div>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>

      {/* Technology Overview */}
      <Card className="bg-white border-slate-200 shadow-lg mb-12">
        <CardContent className="p-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
            <Cpu className="w-6 h-6" />
            Technology Overview
          </h2>
          <div className="space-y-4 text-slate-700">
            <p>
              Our system is built using <strong>Deep Learning and Computer Vision</strong> techniques, 
              powered by an <strong>open-source model</strong> that has been fine-tuned and customized 
              for traffic monitoring applications. The model is trained on extensive datasets of 
              traffic scenarios to identify and track multiple vehicle types including cars, trucks, 
              motorcycles, buses, and more.
            </p>
            <p>
              The detection pipeline processes video frames in real-time, applying object detection 
              algorithms to locate vehicles, extract license plate information, and analyze traffic 
              patterns. Advanced image enhancement techniques ensure reliable performance even in 
              challenging lighting conditions and at night.
            </p>
            <p>
              When violations are detected, the system automatically generates detailed reports including 
              timestamps, vehicle information, and violation type. For accident detection, emergency 
              protocols are immediately triggered, notifying relevant authorities for rapid response.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Benefits */}
      <Card className="bg-gradient-to-br from-blue-600 to-purple-600 border-0 shadow-xl">
        <CardContent className="p-8">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
            <TrendingUp className="w-6 h-6" />
            Benefits & Impact
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-semibold text-white mb-2">For Traffic Management</h3>
              <ul className="space-y-2 text-blue-50">
                <li>• Real-time traffic flow monitoring</li>
                <li>• Automated violation detection and reporting</li>
                <li>• Data-driven traffic optimization insights</li>
                <li>• Reduced need for manual surveillance</li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white mb-2">For Public Safety</h3>
              <ul className="space-y-2 text-blue-50">
                <li>• Faster emergency response times</li>
                <li>• Improved road safety compliance</li>
                <li>• 24/7 monitoring capabilities</li>
                <li>• Evidence collection for incidents</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}