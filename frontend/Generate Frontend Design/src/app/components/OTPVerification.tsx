import { useState } from "react";
import { useNavigate } from "react-router";
import { ShieldCheck } from "lucide-react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "./ui/input-otp";
import { toast } from "sonner";
import { API } from "../../api/api";

export function OTPVerification() {
  const navigate = useNavigate();
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);

  const handleVerifyOTP = async () => {
    if (otp.length !== 6) {
      toast.error("Please enter a valid 6-digit OTP");
      return;
    }

    const email = sessionStorage.getItem("pendingEmail");

    if (!email) {
      toast.error("Session expired. Please register again.");
      navigate("/register");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(API.verifyOtp, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Invalid OTP");
        return;
      }

      sessionStorage.removeItem("pendingEmail");
      toast.success("Email verified! You can now login.");
      navigate("/login");
    } catch {
      toast.error("Could not connect to server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md bg-white/90 border-slate-200 backdrop-blur-sm shadow-xl">
        <CardHeader className="space-y-1">
          <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center mb-4 mx-auto">
            <ShieldCheck className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-2xl text-center text-slate-900">Verify Your Email</CardTitle>
          <CardDescription className="text-center text-slate-600">
            We've sent a 6-digit OTP to your email
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex justify-center">
            <InputOTP maxLength={6} value={otp} onChange={setOtp}>
              <InputOTPGroup>
                <InputOTPSlot index={0} className="bg-slate-50 border-slate-300 text-slate-900" />
                <InputOTPSlot index={1} className="bg-slate-50 border-slate-300 text-slate-900" />
                <InputOTPSlot index={2} className="bg-slate-50 border-slate-300 text-slate-900" />
                <InputOTPSlot index={3} className="bg-slate-50 border-slate-300 text-slate-900" />
                <InputOTPSlot index={4} className="bg-slate-50 border-slate-300 text-slate-900" />
                <InputOTPSlot index={5} className="bg-slate-50 border-slate-300 text-slate-900" />
              </InputOTPGroup>
            </InputOTP>
          </div>

          <Button
            onClick={handleVerifyOTP}
            disabled={loading}
            className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
          >
            {loading ? "Verifying..." : "Verify OTP"}
          </Button>

          <div className="text-center">
            <p className="text-slate-600 text-sm">
              Didn't receive the code?{" "}
              <button className="text-blue-600 hover:text-blue-700 font-semibold transition-colors">
                Resend OTP
              </button>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}