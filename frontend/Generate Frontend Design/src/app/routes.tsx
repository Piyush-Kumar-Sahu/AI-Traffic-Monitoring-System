import { createBrowserRouter } from "react-router";
import { Root } from "./components/Root";
import { Dashboard } from "./components/Dashboard";
import { Login } from "./components/Login";
import { Register } from "./components/Register";
import { OTPVerification } from "./components/OTPVerification";
import { VideoAnalysis } from "./components/VideoAnalysis";
import { UserProfile } from "./components/UserProfile";
import { AdminDashboard } from "./components/AdminDashboard";
import { About } from "./components/About";
import { Contact } from "./components/Contact";
import { Developers } from "./components/Developers";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    children: [
      { index: true, Component: Dashboard },
      { path: "login", Component: Login },
      { path: "register", Component: Register },
      { path: "verify-otp", Component: OTPVerification },
      { path: "analysis", Component: VideoAnalysis },
      { path: "profile", Component: UserProfile },
      { path: "admin", Component: AdminDashboard },
      { path: "about", Component: About },
      { path: "contact", Component: Contact },
      { path: "developers", Component: Developers },
    ],
  },
]);
