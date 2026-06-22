import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Lock, Eye, EyeOff, ArrowRight, ShieldCheck, HelpCircle } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import "./login.css";

export default function Login({ onLogin }) {
  const [activeTab, setActiveTab] = useState("standard"); // "standard" or "sso"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [ssoDomain, setSsoDomain] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  
  // Interaction/Error states
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [shake, setShake] = useState(false);
  const [socialLoading, setSocialLoading] = useState(null); // null, "google", or "github"

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 500);
  };

  const handleSocialLogin = (provider) => {
    setError("");
    setSocialLoading(provider);

    // Simulate OAuth redirection/handshake delay
    setTimeout(() => {
      setSocialLoading(null);
      onLogin(`mock.${provider}@docugaze.io`);
    }, 1000);
  };

  const handleStandardSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill out all fields.");
      triggerShake();
      return;
    }
    
    // Simple email regex validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Please enter a valid email address.");
      triggerShake();
      return;
    }

    setError("");
    setIsLoading(true);
    
    // Mock network request delay
    setTimeout(() => {
      setIsLoading(false);
      onLogin(email);
    }, 1200);
  };

  const handleSsoSubmit = async (e) => {
    e.preventDefault();
    if (!ssoDomain) {
      setError("Please enter your organization domain.");
      triggerShake();
      return;
    }

    setError("");
    setIsLoading(true);

    // Mock network request delay
    setTimeout(() => {
      setIsLoading(false);
      onLogin(`${ssoDomain}@enterprise.sso`);
    }, 1200);
  };

  return (
    <div className="login-page">
      {/* Background Orbs */}
      <div className="orb-container">
        <div className="orb orb-1"></div>
        <div className="orb orb-2"></div>
        <div className="orb orb-3"></div>
      </div>

      {/* Floating Theme Toggle (Top-Right) */}
      <div className="absolute top-6 right-6 z-10">
        <ThemeToggle />
      </div>

      {/* Main Container */}
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-[440px] px-6 z-10"
      >
        <div className="relative glass border-white/10 dark:border-white/10 rounded-3xl shadow-glass-lg p-8 md:p-10 backdrop-blur-2xl bg-white/5 dark:bg-slate-900/40 login-card">
          {/* Top Logo and Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center p-3.5 bg-brand-gradient rounded-2xl shadow-glow mb-4 text-white logo-badge">
              {/* Specialized SVG Logo for DocuGaze */}
              <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M19 3H5C3.89543 3 3 3.89543 3 5V19C3 20.1046 3.89543 21 5 21H19C20.1046 21 21 20.1046 21 19V5C21 3.89543 20.1046 3 19 3Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M7 8H17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M7 12H17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M7 16H13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <circle cx="17" cy="16" r="2.5" fill="currentColor" opacity="0.3" stroke="currentColor" strokeWidth="1"/>
              </svg>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-2">
              DocuGaze <span className="bg-brand-gradient bg-clip-text text-transparent font-medium">Deck</span>
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Enterprise Document Management Portal
            </p>
            <div className="mt-3 inline-flex items-center gap-2 text-xs text-slate-400 dark:text-slate-500">
              <HelpCircle className="h-4 w-4" />
              <span>Secure authentication · SAML & OAuth ready</span>
            </div>
          </div>

          {/* Tab Switcher */}
          <div className="relative flex p-1 bg-slate-200/60 dark:bg-white/5 rounded-xl mb-6">
            <button
              onClick={() => { setActiveTab("standard"); setError(""); }}
              className={`flex-1 py-2 text-sm font-semibold rounded-lg z-10 transition-colors duration-200 ${
                activeTab === "standard" ? "text-slate-900 dark:text-white" : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              Standard Account
            </button>
            <button
              onClick={() => { setActiveTab("sso"); setError(""); }}
              className={`flex-1 py-2 text-sm font-semibold rounded-lg z-10 transition-colors duration-200 ${
                activeTab === "sso" ? "text-slate-900 dark:text-white" : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              Enterprise SSO
            </button>
            
            {/* Sliding Underline Background */}
            <motion.div
              layoutId="activeTabIndicator"
              className="absolute top-1 bottom-1 left-1 bg-white dark:bg-slate-800 rounded-lg shadow-soft"
              style={{
                width: "calc(50% - 4px)",
                left: activeTab === "standard" ? "4px" : "calc(50% + 0px)",
              }}
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
            />
          </div>

          {/* Error Alert Box */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0, y: -10 }}
                animate={{ opacity: 1, height: "auto", y: 0 }}
                exit={{ opacity: 0, height: 0, y: -10 }}
                className="bg-red-500/10 border border-red-500/20 text-red-500 dark:text-red-400 text-xs rounded-xl p-3.5 mb-6 overflow-hidden flex items-start gap-2.5"
              >
                <span className="font-semibold">⚠️</span>
                <span>{error}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Form Content Area */}
          <motion.div
            animate={shake ? { x: [-6, 6, -6, 6, -4, 4, 0] } : {}}
            transition={{ duration: 0.4 }}
          >
            <AnimatePresence mode="wait">
              {activeTab === "standard" ? (
                <motion.form
                  key="standard-form"
                  onSubmit={handleStandardSubmit}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.2 }}
                  className="flex flex-col gap-4"
                >
                  {/* Email Input */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider ml-1">
                      Email Address
                    </label>
                    <div className="relative flex items-center">
                      <Mail className="absolute left-3.5 text-slate-400 dark:text-slate-500 h-5 w-5 pointer-events-none" />
                      <input
                        type="email"
                        placeholder="you@company.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        disabled={isLoading}
                        aria-label="Email address"
                        className="w-full h-11 pl-11 pr-4 rounded-xl glass border-slate-300 dark:border-white/10 bg-white/40 dark:bg-white/5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:ring-2 focus:ring-brand-primary outline-none transition-all"
                      />
                    </div>
                  </div>

                  {/* Password Input */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between items-center px-1">
                      <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        Password
                      </label>
                      <a
                        href="#forgot"
                        onClick={(e) => { e.preventDefault(); alert("Mock password reset request triggered."); }}
                        className="text-xs font-semibold text-brand-primary hover:brightness-110 transition-all"
                      >
                        Forgot?
                      </a>
                    </div>
                    <div className="relative flex items-center">
                      <Lock className="absolute left-3.5 text-slate-400 dark:text-slate-500 h-5 w-5 pointer-events-none" />
                      <input
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        disabled={isLoading}
                        aria-label="Password"
                        className="w-full h-11 pl-11 pr-11 rounded-xl glass border-slate-300 dark:border-white/10 bg-white/40 dark:bg-white/5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:ring-2 focus:ring-brand-primary outline-none transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 focus:outline-none"
                      >
                        {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>
                  </div>

                  {/* Remember Me */}
                  <div className="flex items-center gap-2 px-1 mt-1">
                    <label className="relative flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-5 h-5 bg-slate-200 dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-md peer-checked:bg-brand-primary peer-checked:border-brand-primary flex items-center justify-center transition-colors">
                        {rememberMe && (
                          <svg className="w-3.5 h-3.5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        )}
                      </div>
                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 ml-2.5">
                        Remember this device
                      </span>
                    </label>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="btn-shimmer w-full h-12 mt-3 bg-brand-gradient text-white rounded-xl font-bold text-sm shadow-glow hover:shadow-glass-lg hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-75 disabled:pointer-events-none"
                  >
                    {isLoading ? (
                      <span className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                    ) : (
                      <>
                        Sign In
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </motion.form>
              ) : (
                <motion.form
                  key="sso-form"
                  onSubmit={handleSsoSubmit}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                  className="flex flex-col gap-4"
                >
                  {/* SSO Domain Input */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider ml-1">
                      Enterprise Domain
                    </label>
                    <div className="relative flex items-center">
                      <ShieldCheck className="absolute left-3.5 text-slate-400 dark:text-slate-500 h-5 w-5 pointer-events-none" />
                      <input
                        type="text"
                        placeholder="company.com"
                        value={ssoDomain}
                        onChange={(e) => setSsoDomain(e.target.value)}
                        disabled={isLoading}
                        aria-label="Organization domain"
                        className="w-full h-11 pl-11 pr-4 rounded-xl glass border-slate-300 dark:border-white/10 bg-white/40 dark:bg-white/5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:ring-2 focus:ring-brand-primary outline-none transition-all"
                      />
                    </div>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500 ml-1 leading-relaxed mt-1">
                      Enter your organization's custom domain (e.g. acme.com) to redirect to your identity provider.
                    </p>
                  </div>

                  {/* SSO Submit Button */}
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="btn-shimmer w-full h-12 mt-4 bg-brand-gradient text-white rounded-xl font-bold text-sm shadow-glow hover:shadow-glass-lg hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-75 disabled:pointer-events-none"
                  >
                    {isLoading ? (
                      <span className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                    ) : (
                      <>
                        Authenticate with SSO
                        <ShieldCheck className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Social Logins Divider */}
          <div className="relative flex items-center justify-center my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-300 dark:border-white/10"></div>
            </div>
            <span className="relative px-3 bg-white dark:bg-[#0c1328] dark:bg-opacity-0 text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Or sign in with
            </span>
          </div>

          {/* Social Logins Grid */}
          <div className="grid grid-cols-2 gap-3.5">
            <button
              onClick={() => handleSocialLogin("google")}
              disabled={isLoading || socialLoading !== null}
              className="flex items-center justify-center gap-2 h-11 glass border-slate-300 dark:border-white/10 hover:bg-slate-200/50 dark:hover:bg-white/5 rounded-xl text-slate-700 dark:text-slate-300 font-semibold text-xs active:scale-[0.98] transition-all disabled:opacity-50 disabled:pointer-events-none"
            >
              {socialLoading === "google" ? (
                <span className="h-4 w-4 border-2 border-slate-400 dark:border-slate-500 border-t-transparent rounded-full animate-spin"></span>
              ) : (
                /* Google Brand SVG */
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
                </svg>
              )}
              {socialLoading === "google" ? "Connecting..." : "Google"}
            </button>
            <button
              onClick={() => handleSocialLogin("github")}
              disabled={isLoading || socialLoading !== null}
              className="flex items-center justify-center gap-2 h-11 glass border-slate-300 dark:border-white/10 hover:bg-slate-200/50 dark:hover:bg-white/5 rounded-xl text-slate-700 dark:text-slate-300 font-semibold text-xs active:scale-[0.98] transition-all disabled:opacity-50 disabled:pointer-events-none"
            >
              {socialLoading === "github" ? (
                <span className="h-4 w-4 border-2 border-slate-400 dark:border-slate-500 border-t-transparent rounded-full animate-spin"></span>
              ) : (
                /* GitHub SVG */
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                  <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.9-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0012 2z" />
                </svg>
              )}
              {socialLoading === "github" ? "Connecting..." : "GitHub"}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}