import { Outlet, Link, useNavigate } from "react-router";
import { useState, useEffect } from "react";
import { User, LogOut, Menu, X } from "lucide-react";
import { Button } from "./ui/button";
import { initializeDemoData } from "../utils/initDemoData";

export function Root() {
  const [user, setUser] = useState<{ name: string; role: string } | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    document.documentElement.classList.remove('dark');
    
    initializeDemoData();
    
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }

    const handleStorageChange = () => {
      const updatedUser = localStorage.getItem("user");
      if (updatedUser) {
        setUser(JSON.parse(updatedUser));
      } else {
        setUser(null);
      }
    };

    window.addEventListener("storage", handleStorageChange);
    
    const handleUserChange = () => {
      const updatedUser = localStorage.getItem("user");
      if (updatedUser) {
        setUser(JSON.parse(updatedUser));
      } else {
        setUser(null);
      }
    };
    
    window.addEventListener("userChanged", handleUserChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("userChanged", handleUserChange);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50">
      <nav className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">AI</span>
              </div>
              <span className="text-slate-900 font-semibold text-lg hidden sm:block">
                Traffic Monitor
              </span>
            </Link>

            <div className="hidden md:flex items-center space-x-6">
              <Link to="/" className="text-slate-700 hover:text-slate-900 transition-colors">
                Home
              </Link>
              <Link to="/about" className="text-slate-700 hover:text-slate-900 transition-colors">
                About
              </Link>
              <Link to="/developers" className="text-slate-700 hover:text-slate-900 transition-colors">
                Developer
              </Link>
              <Link to="/contact" className="text-slate-700 hover:text-slate-900 transition-colors">
                Contact
              </Link>

              {user ? (
                <>
                  {user.role === "admin" && (
                    <Link to="/admin" className="text-slate-700 hover:text-slate-900 transition-colors">
                      Admin
                    </Link>
                  )}
                  <Link to="/profile" className="flex items-center justify-center w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full text-white font-semibold hover:shadow-lg transition-shadow">
                    {user.name.charAt(0).toUpperCase()}
                  </Link>
                  <Button
                    onClick={handleLogout}
                    variant="ghost"
                    size="sm"
                    className="text-slate-700 hover:text-slate-900"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Logout
                  </Button>
                </>
              ) : (
                <div className="flex items-center gap-3">
                  <Link to="/login">
                    <Button size="sm" variant="ghost" className="text-slate-700 hover:text-slate-900">
                      Login
                    </Button>
                  </Link>
                  <Link to="/register">
                    <Button size="sm" className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                      Register
                    </Button>
                  </Link>
                </div>
              )}
            </div>

            <button
              className="md:hidden text-slate-900"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {mobileMenuOpen && (
            <div className="md:hidden py-4 space-y-3">
              <Link
                to="/"
                className="block text-slate-700 hover:text-slate-900 transition-colors py-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                Home
              </Link>
              <Link
                to="/about"
                className="block text-slate-700 hover:text-slate-900 transition-colors py-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                About
              </Link>
              <Link
                to="/developers"
                className="block text-slate-700 hover:text-slate-900 transition-colors py-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                Developer
              </Link>
              <Link
                to="/contact"
                className="block text-slate-700 hover:text-slate-900 transition-colors py-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                Contact
              </Link>

              {user ? (
                <>
                  {user.role === "admin" && (
                    <Link
                      to="/admin"
                      className="block text-slate-700 hover:text-slate-900 transition-colors py-2"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Admin Dashboard
                    </Link>
                  )}
                  <Link
                    to="/profile"
                    className="block text-slate-700 hover:text-slate-900 transition-colors py-2"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Profile
                  </Link>
                  <button
                    onClick={() => {
                      handleLogout();
                      setMobileMenuOpen(false);
                    }}
                    className="text-slate-700 hover:text-slate-900 transition-colors py-2"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block py-2"
                  >
                    <Button size="sm" variant="ghost" className="w-full text-slate-700">
                      Login
                    </Button>
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block py-2"
                  >
                    <Button size="sm" className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 w-full">
                      Register
                    </Button>
                  </Link>
                </>
              )}
            </div>
          )}
        </div>
      </nav>

      <div className="min-h-[calc(100vh-4rem)]">
        <Outlet />
      </div>

      <footer className="bg-slate-900 text-white mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-xl">AI</span>
                </div>
                <span className="text-white font-semibold text-lg">Traffic Monitor</span>
              </div>
              <p className="text-slate-400 text-sm">
                Intelligent traffic monitoring powered by computer vision and deep learning.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Quick Links</h3>
              <ul className="space-y-2 text-slate-400 text-sm">
                <li><Link to="/" className="hover:text-white transition-colors">Home</Link></li>
                <li><Link to="/about" className="hover:text-white transition-colors">About</Link></li>
                <li><Link to="/developers" className="hover:text-white transition-colors">Developer</Link></li>
                <li><Link to="/contact" className="hover:text-white transition-colors">Contact</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">About the Project</h3>
              <p className="text-slate-400 text-sm">
                AI Traffic Monitoring System is an intelligent web-based platform that analyzes traffic images and videos using AI to detect vehicles, identify traffic violations, and monitor accidents. The system generates detailed user-specific reports, helping improve traffic management and safety through automated insights.
              </p>
            </div>
          </div>
          <div className="border-t border-slate-800 mt-8 pt-8 text-center text-slate-400 text-sm">
            <p>© 2026 AI Traffic Monitoring System. All rights reserved.</p>
            <p>Please not Online GPU is not avaliable so when you upload video and analysis start it may take long time because it run on CPU.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}