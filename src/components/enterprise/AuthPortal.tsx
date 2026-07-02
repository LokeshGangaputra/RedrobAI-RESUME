import React, { useState } from "react";
import { 
  Mail, 
  Lock, 
  User, 
  Smartphone, 
  Building2, 
  Globe, 
  Users, 
  Check, 
  ArrowRight, 
  ArrowLeft, 
  ShieldCheck, 
  KeyRound, 
  Sparkles,
  ShieldAlert,
  Fingerprint,
  GitBranch,
  Award
} from "lucide-react";

interface AuthPortalProps {
  onLoginSuccess: (user: { name: string; email: string; role: string; organization: string }) => void;
}

export const AuthPortal: React.FC<AuthPortalProps> = ({ onLoginSuccess }) => {
  const [activeMode, setActiveMode] = useState<"signin" | "signup" | "forgot" | "otp" | "two_factor" | "magic_link">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  // Registration Flow (Steps 1 to 4)
  const [registerStep, setRegisterStep] = useState(1);
  const [selectedRole, setSelectedRole] = useState("Recruiter");
  const [companyName, setCompanyName] = useState("");
  const [companyWebsite, setCompanyWebsite] = useState("");
  const [industry, setIndustry] = useState("");
  const [companySize, setCompanySize] = useState("51-200");
  const [country, setCountry] = useState("India");
  const [otpCode, setOtpCode] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // Candidate-specific profile fields
  const [candidateTitle, setCandidateTitle] = useState("");
  const [candidateSkills, setCandidateSkills] = useState("");
  const [candidatePortfolio, setCandidatePortfolio] = useState("");
  const [candidateSalary, setCandidateSalary] = useState("10-20");
  const [candidateWorkMode, setCandidateWorkMode] = useState("Remote");

  // Recruiter-specific fields
  const [recruiterFocus, setRecruiterFocus] = useState("Engineering");

  // Hiring Manager-specific fields
  const [hiringDepartment, setHiringDepartment] = useState("Engineering");
  const [hiringHeadcount, setHiringHeadcount] = useState("1-5");
  const [hiringTechStack, setHiringTechStack] = useState("");

  const handleSocialLogin = (provider: string) => {
    // Simulate high-fidelity social handshake
    setErrorMessage("");
    const defaultOrg = companyName || "Redrob Technologies";
    setTimeout(() => {
      onLoginSuccess({
        name: `Verified ${provider} User`,
        email: email || `user@${provider.toLowerCase()}.com`,
        role: "Recruiter",
        organization: defaultOrg
      });
    }, 800);
  };

  const handleMagicLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setErrorMessage("Please input a valid email address.");
      return;
    }
    setActiveMode("otp");
    setErrorMessage("Magic Link Sent! Check your mail or enter '123456' as the confirmation OTP.");
  };

  const handleSignInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMessage("Please fill all authentication inputs.");
      return;
    }
    // Standard bypass credential
    if (password.length < 4) {
      setErrorMessage("Credentials must be at least 4 characters.");
      return;
    }
    
    // Check if 2FA is needed
    setActiveMode("two_factor");
  };

  const handleOTPComplete = (code: string) => {
    if (code === "123456" || code.length === 6) {
      let org = companyName || "Redrob Labs";
      if (selectedRole === "Candidate") {
        org = candidateTitle || "Candidate Profile";
      } else if (selectedRole === "Hiring Manager") {
        org = `${companyName || "Redrob Labs"} (${hiringDepartment})`;
      }
      onLoginSuccess({
        name: fullName || "Jane Doe",
        email: email || "jane.doe@redrob.io",
        role: selectedRole,
        organization: org
      });
    } else {
      setErrorMessage("Incorrect code. Try entering '123456' which serves as our verification bypass.");
    }
  };

  const nextRegisterStep = () => {
    if (registerStep === 1) {
      if (!fullName || !email || !password || password !== confirmPassword) {
        setErrorMessage("Please complete and confirm all baseline fields.");
        return;
      }
      setErrorMessage("");
      setRegisterStep(2);
    } else if (registerStep === 2) {
      setErrorMessage("");
      setRegisterStep(3);
    } else if (registerStep === 3) {
      if (selectedRole === "Candidate") {
        if (!candidateTitle) {
          setErrorMessage("Please specify your professional title.");
          return;
        }
      } else {
        if (!companyName) {
          setErrorMessage("Registration requires a company name.");
          return;
        }
      }
      setErrorMessage("");
      setRegisterStep(4);
    }
  };

  const rbacRoles = [
    { value: "Super Admin", desc: "Global server administrator with full core platform system logs" },
    { value: "Admin", desc: "Corporate operations engineer covering workspace user blocks" },
    { value: "Organization Owner", desc: "Corporate billing lead and membership controller" },
    { value: "Recruitment Lead", desc: "Coordinator of interview teams and job design boards" },
    { value: "Recruiter", desc: "Primary reviewer of technical candidates and index matcher" },
    { value: "Hiring Manager", desc: "Decision authority for engineering candidate simulations" },
    { value: "Interviewer", desc: "Signal validator and boardroom debate panelist" },
    { value: "Candidate", desc: "Accesses active talent profiles and certifications verification" },
    { value: "Guest", desc: "Read-only metrics observer with analytics clearance" }
  ];

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4 bg-slate-50/50">
      <div className="w-full max-w-xl bg-white rounded-3xl border border-gray-100 p-6 md:p-8 shadow-xl flex flex-col justify-between space-y-6">
        
        {/* top header layout */}
        <div className="space-y-2 text-center">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg mx-auto">
            <Fingerprint className="h-6 w-6" />
          </div>
          <h2 className="font-sans text-2xl font-bold tracking-tight text-gray-900">
            {activeMode === "signin" && "Sign In to Redrob Enterprise"}
            {activeMode === "signup" && `Enterprise Workspace Register`}
            {activeMode === "forgot" && "Reset Password Vault"}
            {activeMode === "otp" && "Verification Required"}
            {activeMode === "two_factor" && "Multi-Factor Lock (2FA)"}
          </h2>
          <p className="text-xs text-slate-500">
            {activeMode === "signin" && "Secure gateway supporting encrypted enterprise SAML, passwords & passwordless SSO."}
            {activeMode === "signup" && `Complete your corporate profile configuration (Step ${registerStep} of 4).`}
            {activeMode === "forgot" && "Supply your enterprise email to trigger an automatic security reset token."}
            {activeMode === "otp" && "We have transmitted a security OTP. Enter it below to unlock access."}
            {activeMode === "two_factor" && "To protect your tenant, enter the rolling token from your corporate Authenticator."}
          </p>
        </div>

        {errorMessage && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 flex items-start gap-2.5">
            <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
            <p className="font-medium leading-normal">{errorMessage}</p>
          </div>
        )}

        {/* SIGN IN VIEW */}
        {activeMode === "signin" && (
          <div className="space-y-5">
            <form onSubmit={handleSignInSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">Corporate Email</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    placeholder="e.g. recruit@company.io"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full text-xs pl-10 pr-4 py-2.5 bg-slate-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-600/15 focus:border-indigo-600 rounded-xl"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">Password</label>
                  <button 
                    type="button" 
                    onClick={() => setActiveMode("forgot")}
                    className="text-[10px] uppercase font-mono font-bold text-indigo-600 hover:underline"
                  >
                    Forgot Key?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full text-xs pl-10 pr-4 py-2.5 bg-slate-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-600/15 focus:border-indigo-600 rounded-xl"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <label className="flex items-center space-x-2 cursor-pointer select-none">
                  <input type="checkbox" className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-600" />
                  <span className="text-slate-500 font-medium">Keep session logged in</span>
                </label>

                <button 
                  type="button"
                  onClick={() => setActiveMode("magic_link")}
                  className="text-xs font-bold text-indigo-600 hover:underline"
                >
                  Passwordless Magic Login
                </button>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-slate-900 border border-slate-950 text-white font-bold text-xs shadow-md hover:bg-slate-800 transition-all cursor-pointer flex items-center justify-center space-x-2"
              >
                <span>Sign In</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {/* Split */}
            <div className="relative py-2">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-100"></div></div>
              <div className="relative flex justify-center text-[10px] uppercase font-mono bg-white px-3 text-slate-400 font-bold">Or federated login provider</div>
            </div>

            {/* OAuth Buttons */}
            <div className="grid grid-cols-2 gap-2.5">
              <button 
                onClick={() => handleSocialLogin("Google")}
                className="flex items-center justify-center space-x-2 py-2 border border-gray-200 hover:bg-slate-50 rounded-xl text-xs font-medium text-slate-600 cursor-pointer"
              >
                <Globe className="h-4 w-4 text-indigo-600" />
                <span>Google</span>
              </button>
              <button 
                onClick={() => handleSocialLogin("GitHub")}
                className="flex items-center justify-center space-x-2 py-2 border border-gray-200 hover:bg-slate-50 rounded-xl text-xs font-medium text-slate-600 cursor-pointer"
              >
                <GitBranch className="h-4 w-4 text-emerald-600" />
                <span>GitHub</span>
              </button>
              <button 
                onClick={() => handleSocialLogin("LinkedIn")}
                className="flex items-center justify-center space-x-2 py-2 border border-gray-200 hover:bg-slate-50 rounded-xl text-xs font-semibold text-slate-600 col-span-2 cursor-pointer"
              >
                <Award className="h-4 w-4 text-amber-500" />
                <span>SSO with LinkedIn Career Suite</span>
              </button>
            </div>

            <div className="pt-4 border-t border-gray-100 text-center">
              <p className="text-xs text-slate-500">
                New candidate or hiring team? {" "}
                <button 
                  onClick={() => { setActiveMode("signup"); setRegisterStep(1); }}
                  className="font-bold text-indigo-600 hover:underline"
                >
                  Create Organization Space
                </button>
              </p>
            </div>
          </div>
        )}

        {/* SIGN UP REGISTER FLOW (Steps 1 to 4) */}
        {activeMode === "signup" && (
          <div className="space-y-6">
            
            {/* Steps indicator */}
            <div className="flex items-center justify-between border-b pb-4 border-gray-50 shrink-0">
              {[1, 2, 3, 4].map((step) => (
                <div key={step} className="flex items-center space-x-2">
                  <div className={`h-6 w-6 rounded-full flex items-center justify-center font-bold text-[10px] uppercase ${
                    registerStep === step 
                      ? "bg-indigo-600 text-white shadow-sm ring-4 ring-indigo-50"
                      : registerStep > step 
                        ? "bg-teal-500 text-white" 
                        : "bg-slate-100 text-slate-400"
                  }`}>
                    {registerStep > step ? <Check className="h-3 w-3" /> : step}
                  </div>
                  <span className={`text-[10px] font-mono uppercase font-bold hidden sm:inline ${registerStep === step ? "text-indigo-600" : "text-slate-400"}`}>
                    {step === 1 && "Start"}
                    {step === 2 && "Role"}
                    {step === 3 && (
                      selectedRole === "Candidate" 
                        ? "Profile" 
                        : selectedRole === "Hiring Manager" 
                          ? "Department" 
                          : "Company"
                    )}
                    {step === 4 && "Confirm"}
                  </span>
                </div>
              ))}
            </div>

            {/* Step 1: Basic Info */}
            {registerStep === 1 && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. Jane Doe"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full text-xs pl-10 pr-4 py-2.5 bg-slate-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-600/15 focus:border-indigo-600 rounded-xl"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">Corporate Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="email"
                      required
                      placeholder="e.g. jane@redrob.io"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full text-xs pl-10 pr-4 py-2.5 bg-slate-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-600/15 focus:border-indigo-600 rounded-xl"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">Mobile Phone</label>
                  <div className="relative">
                    <Smartphone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="tel"
                      required
                      placeholder="+91 98765 43210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full text-xs pl-10 pr-4 py-2.5 bg-slate-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-600/15 focus:border-indigo-600 rounded-xl"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">Password</label>
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full text-xs p-2.5 bg-slate-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-600/15 focus:border-indigo-600 rounded-xl"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">Confirm Password</label>
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full text-xs p-2.5 bg-slate-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-600/15 focus:border-indigo-600 rounded-xl"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Role Selection */}
            {registerStep === 2 && (
              <div className="space-y-3">
                <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400 block">Select Professional Persona Role</label>
                <div className="grid grid-cols-1 gap-2 max-h-72 overflow-y-auto pr-1">
                  {rbacRoles.map((role) => (
                    <div 
                      key={role.value}
                      onClick={() => setSelectedRole(role.value)}
                      className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between text-left ${
                        selectedRole === role.value 
                          ? "bg-indigo-50 border-indigo-500 ring-1 ring-indigo-500/10" 
                          : "border-gray-100 hover:bg-slate-50"
                      }`}
                    >
                      <div className="space-y-1 pr-4">
                        <span className="text-xs font-bold text-gray-900 block">{role.value}</span>
                        <span className="text-[10px] text-slate-400 leading-normal block">{role.desc}</span>
                      </div>
                      <div className={`h-5 w-5 rounded-full border flex items-center justify-center shrink-0 ${selectedRole === role.value ? "bg-indigo-600 border-indigo-600 text-white" : "border-gray-300"}`}>
                        {selectedRole === role.value && <Check className="h-3 w-3" />}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Step 3: Organization / Profile Setup */}
            {registerStep === 3 && (
              <div className="space-y-4">
                {selectedRole === "Candidate" ? (
                  /* Candidate Profile Form */
                  <div className="space-y-4">
                    <div className="bg-indigo-50/50 p-3.5 rounded-2xl border border-indigo-100 flex items-center space-x-2.5">
                      <Sparkles className="h-4 w-4 text-indigo-600 shrink-0" />
                      <span className="text-[10px] text-indigo-900 font-semibold leading-relaxed font-sans block">
                        Let's build your Redrob Talent DNA candidate profile instead of a company setup.
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400 block">Professional Title / Specialty</label>
                      <div className="relative">
                        <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                          type="text"
                          required
                          placeholder="e.g. Senior Frontend Engineer / ML Architect"
                          value={candidateTitle}
                          onChange={(e) => setCandidateTitle(e.target.value)}
                          className="w-full text-xs pl-10 pr-4 py-2.5 bg-slate-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-600/15 focus:border-indigo-600 rounded-xl font-medium text-gray-800"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400 block">Key Tech Stack / Skills</label>
                      <div className="relative">
                        <GitBranch className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                          type="text"
                          placeholder="e.g. React, TypeScript, Node.js, Python, AWS"
                          value={candidateSkills}
                          onChange={(e) => setCandidateSkills(e.target.value)}
                          className="w-full text-xs pl-10 pr-4 py-2.5 bg-slate-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-600/15 focus:border-indigo-600 rounded-xl font-medium text-gray-800"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400 block">LinkedIn or GitHub Portfolio URL</label>
                      <div className="relative">
                        <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                          type="url"
                          placeholder="e.g. https://github.com/username"
                          value={candidatePortfolio}
                          onChange={(e) => setCandidatePortfolio(e.target.value)}
                          className="w-full text-xs pl-10 pr-4 py-2.5 bg-slate-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-600/15 focus:border-indigo-600 rounded-xl font-medium text-gray-800"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400 block">Expected Salary (LPA INR)</label>
                        <select
                          value={candidateSalary}
                          onChange={(e) => setCandidateSalary(e.target.value)}
                          className="w-full text-xs p-2.5 bg-slate-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-600/15 focus:border-indigo-600 rounded-xl font-medium text-gray-800"
                        >
                          <option value="5-10">5 - 10 LPA</option>
                          <option value="10-20">10 - 20 LPA</option>
                          <option value="20-35">20 - 35 LPA</option>
                          <option value="35-50">35 - 50 LPA</option>
                          <option value="50+">50+ LPA</option>
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400 block">Preferred Work Mode</label>
                        <select
                          value={candidateWorkMode}
                          onChange={(e) => setCandidateWorkMode(e.target.value)}
                          className="w-full text-xs p-2.5 bg-slate-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-600/15 focus:border-indigo-600 rounded-xl font-medium text-gray-800"
                        >
                          <option value="Remote">Remote First</option>
                          <option value="Hybrid">Hybrid Workspace</option>
                          <option value="Onsite">On-Site Office</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ) : selectedRole === "Hiring Manager" ? (
                  /* Hiring Manager Setup Form */
                  <div className="space-y-4">
                    <div className="bg-indigo-50/50 p-3.5 rounded-2xl border border-indigo-100 flex items-center space-x-2.5">
                      <Users className="h-4 w-4 text-indigo-600 shrink-0" />
                      <span className="text-[10px] text-indigo-900 font-semibold leading-relaxed font-sans block">
                        Set up your team, engineering department & active hiring parameters.
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400 block">Company Name</label>
                      <div className="relative">
                        <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                          type="text"
                          required
                          placeholder="e.g. Redrob Engineering"
                          value={companyName}
                          onChange={(e) => setCompanyName(e.target.value)}
                          className="w-full text-xs pl-10 pr-4 py-2.5 bg-slate-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-600/15 focus:border-indigo-600 rounded-xl font-medium text-gray-800"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400 block">Your Engineering Unit / Department</label>
                      <div className="relative">
                        <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                          type="text"
                          placeholder="e.g. Platform Infrastructure / Core Frontend Team"
                          value={hiringDepartment}
                          onChange={(e) => setHiringDepartment(e.target.value)}
                          className="w-full text-xs pl-10 pr-4 py-2.5 bg-slate-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-600/15 focus:border-indigo-600 rounded-xl font-medium text-gray-800"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400 block">Annual Open Headcount</label>
                        <select
                          value={hiringHeadcount}
                          onChange={(e) => setHiringHeadcount(e.target.value)}
                          className="w-full text-xs p-2.5 bg-slate-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-600/15 focus:border-indigo-600 rounded-xl font-medium text-gray-800"
                        >
                          <option value="1-5">1-5 Positions</option>
                          <option value="6-20">6-20 Positions</option>
                          <option value="21-50">21-50 Positions</option>
                          <option value="50+">50+ Positions</option>
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400 block">Primary Team Tech Stack</label>
                        <input
                          type="text"
                          placeholder="e.g. Golang, Kubernetes, React"
                          value={hiringTechStack}
                          onChange={(e) => setHiringTechStack(e.target.value)}
                          className="w-full text-xs p-2.5 bg-slate-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-600/15 focus:border-indigo-600 rounded-xl font-medium text-gray-800"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400 block">Company Website</label>
                      <div className="relative">
                        <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                          type="url"
                          placeholder="e.g. https://redrob.io"
                          value={companyWebsite}
                          onChange={(e) => setCompanyWebsite(e.target.value)}
                          className="w-full text-xs pl-10 pr-4 py-2.5 bg-slate-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-600/15 focus:border-indigo-600 rounded-xl font-medium text-gray-800"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Recruiter and Default Setup Form */
                  <div className="space-y-4">
                    <div className="bg-indigo-50/50 p-3.5 rounded-2xl border border-indigo-100 flex items-center space-x-2.5">
                      <Building2 className="h-4 w-4 text-indigo-600 shrink-0" />
                      <span className="text-[10px] text-indigo-900 font-semibold leading-relaxed font-sans block">
                        Set up your Recruiting Agency or Corporate Workspace parameters.
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400 block">Company Name</label>
                      <div className="relative">
                        <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                          type="text"
                          required
                          placeholder="e.g. Redrob Engineering"
                          value={companyName}
                          onChange={(e) => setCompanyName(e.target.value)}
                          className="w-full text-xs pl-10 pr-4 py-2.5 bg-slate-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-600/15 focus:border-indigo-600 rounded-xl font-medium text-gray-800"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400 block">Company Website</label>
                      <div className="relative">
                        <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                          type="url"
                          placeholder="e.g. https://redrob.io"
                          value={companyWebsite}
                          onChange={(e) => setCompanyWebsite(e.target.value)}
                          className="w-full text-xs pl-10 pr-4 py-2.5 bg-slate-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-600/15 focus:border-indigo-600 rounded-xl font-medium text-gray-800"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400 block">Target Recruitment Focus</label>
                      <select
                        value={recruiterFocus}
                        onChange={(e) => setRecruiterFocus(e.target.value)}
                        className="w-full text-xs p-2.5 bg-slate-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-600/15 focus:border-indigo-600 rounded-xl font-medium text-gray-800"
                      >
                        <option value="Engineering">Tech & Engineering Talent</option>
                        <option value="Product">Product & Design Teams</option>
                        <option value="Sales">Marketing & Business Development</option>
                        <option value="Executive">Executive Leadership Search</option>
                        <option value="General">Full Department Staffing</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400 block">Industry</label>
                        <input
                          type="text"
                          placeholder="AI, Software, HR"
                          value={industry}
                          onChange={(e) => setIndustry(e.target.value)}
                          className="w-full text-xs p-2.5 bg-slate-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-600/15 focus:border-indigo-600 rounded-xl font-medium text-gray-800"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400 block">Company Size</label>
                        <select
                          value={companySize}
                          onChange={(e) => setCompanySize(e.target.value)}
                          className="w-full text-xs p-2.5 bg-slate-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-600/15 focus:border-indigo-600 rounded-xl font-medium text-gray-800"
                        >
                          <option value="1-10">1-10 workers</option>
                          <option value="11-50">11-50 workers</option>
                          <option value="51-200">51-200 workers</option>
                          <option value="201-500">201-500 workers</option>
                          <option value="501-1000">51-1000 workers</option>
                          <option value="10001+">Enterprise 10k+</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Step 4: OTP Verification & Success */}
            {registerStep === 4 && (
              <div className="space-y-5 text-center">
                <div className="h-14 w-14 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 flex items-center justify-center mx-auto shadow-sm">
                  <ShieldCheck className="h-7 w-7" />
                </div>
                
                <div className="space-y-1.5">
                  <span className="text-xs font-semibold text-slate-600">Verification OTP sent to {email || "your registered address"}</span>
                  <p className="text-[11px] text-gray-400">Enter validation code '123456' to confirm registration specs.</p>
                </div>

                <div className="max-w-[200px] mx-auto">
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="123456"
                    value={otpCode}
                    onChange={(e) => {
                      setOtpCode(e.target.value);
                      if (e.target.value.length === 6) {
                        handleOTPComplete(e.target.value);
                      }
                    }}
                    className="w-full text-center tracking-[0.7em] font-mono text-lg p-3 bg-slate-50 border border-indigo-500 rounded-xl focus:outline-none focus:ring-4 focus:ring-indigo-600/10"
                  />
                </div>

                <div className="pt-4 flex items-center justify-center space-x-1">
                  <span className="text-[11px] text-gray-400">Didn't receive code?</span>
                  <button type="button" className="text-[11px] text-indigo-600 font-bold hover:underline">Resend OTP</button>
                </div>
              </div>
            )}

            {/* Bottom buttons */}
            <div className={`flex items-center pt-2 ${registerStep > 1 ? "justify-between" : "justify-end"}`}>
              {registerStep > 1 && registerStep < 4 && (
                <button
                  type="button"
                  onClick={() => setRegisterStep(prev => prev - 1)}
                  className="px-4 py-2 border border-gray-200 text-xs font-bold text-gray-500 rounded-xl hover:bg-slate-50 flex items-center space-x-1 cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Back</span>
                </button>
              )}

              {registerStep < 4 ? (
                <button
                  type="button"
                  onClick={nextRegisterStep}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl flex items-center space-x-1 cursor-pointer shadow-md shadow-indigo-600/10"
                >
                  <span>Continue</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleOTPComplete(otpCode)}
                  className="px-5 py-2.5 bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold rounded-xl cursor-pointer"
                >
                  Confirm Account Settings
                </button>
              )}
            </div>

            <div className="pt-3 border-t border-gray-100 text-center">
              <p className="text-xs text-slate-500">
                Already registered in an organization? {" "}
                <button onClick={() => setActiveMode("signin")} className="font-bold text-indigo-600 hover:underline">
                  Sign In (SSO/PW)
                </button>
              </p>
            </div>
          </div>
        )}

        {/* RESET PASSWORD */}
        {activeMode === "forgot" && (
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              setErrorMessage("Recovery transmission executed. Key link sent to email workspace!");
              setActiveMode("signin");
            }} 
            className="space-y-4"
          >
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">Account Recovery Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  placeholder="e.g. key@tenant.com"
                  className="w-full text-xs pl-10 pr-4 py-2.5 bg-slate-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-600/15 focus:border-indigo-600 rounded-xl"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <button 
                type="button" 
                onClick={() => setActiveMode("signin")}
                className="text-xs font-bold text-slate-500 hover:underline"
              >
                Return to Login
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl"
              >
                Issue Password Reset Link
              </button>
            </div>
          </form>
        )}

        {/* MAGIC LINK / PASSWORDLESS */}
        {activeMode === "magic_link" && (
          <form onSubmit={handleMagicLink} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">Select Magic Link Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  placeholder="e.g. magic@redrob.io"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full text-xs pl-10 pr-4 py-2.5 bg-slate-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-600/15 focus:border-indigo-600 rounded-xl"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <button 
                type="button" 
                onClick={() => setActiveMode("signin")}
                className="text-xs font-bold text-slate-500 hover:underline"
              >
                Return to Credentials
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 bg-indigo-600 text-white text-xs font-bold rounded-xl"
              >
                Email Instant Magic Link
              </button>
            </div>
          </form>
        )}

        {/* MULTI FACTOR 2FA OTP */}
        {activeMode === "two_factor" && (
          <div className="space-y-5 text-center">
            <div className="h-12 w-12 rounded-2xl bg-indigo-50 text-indigo-700 flex items-center justify-center mx-auto border border-indigo-100">
              <KeyRound className="h-6 w-6" />
            </div>

            <div className="space-y-1">
              <span className="text-xs font-bold text-gray-800 block">Security OTP Verification Code</span>
              <p className="text-[11px] text-gray-400">Please fetch the rotating 6-digit confirmation code. Bypass token: 123456</p>
            </div>

            <div className="max-w-[200px] mx-auto">
              <input
                type="text"
                maxLength={6}
                placeholder="123456"
                value={otpCode}
                onChange={(e) => {
                  setOtpCode(e.target.value);
                  if (e.target.value.length === 6) {
                    handleOTPComplete(e.target.value);
                  }
                }}
                className="w-full text-center tracking-[0.7em] font-mono text-base p-3 bg-slate-50 border border-gray-200 rounded-xl focus:outline-none focus:border-indigo-600"
              />
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-gray-50 text-xs">
              <button 
                type="button" 
                onClick={() => setActiveMode("signin")}
                className="text-slate-400 font-medium hover:underline"
              >
                Cancel Authorization
              </button>
              <button 
                type="button"
                onClick={() => handleOTPComplete(otpCode)}
                className="font-bold text-indigo-600 hover:underline"
              >
                Verify & Enter
              </button>
            </div>
          </div>
        )}

        {/* ------------------------------------- */}
        {/* INVESTOR SANDBOX AUTOMATIC LOGIN SHEETS */}
        {/* ------------------------------------- */}
        <div className="border-t border-dashed border-gray-200 pt-5 space-y-3">
          <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-3.5 rounded-2xl border border-indigo-100 relative overflow-hidden">
            <div className="flex items-center space-x-1.5 mb-1 bg-indigo-100/60 px-2 py-0.5 rounded-full w-fit">
              <Sparkles className="h-3.5 w-3.5 text-indigo-700 animate-pulse" />
              <span className="text-[9px] uppercase font-bold tracking-wider font-mono text-indigo-800">RBAC Role Simulator</span>
            </div>
            <p className="text-[10px] text-slate-550 leading-relaxed text-justify">
              <strong>Bypass credential checking!</strong> Select one of the 9 requested corporate roles below. The platform's layout, dashboards, and settings views will instantly adjust permissions:
            </p>

            <div className="grid grid-cols-3 gap-1.5 mt-3 select-none">
              {rbacRoles.map((role) => (
                <button
                  key={role.value}
                  onClick={() => {
                    onLoginSuccess({
                      name: `Sandbox ${role.value}`,
                      email: `${role.value.toLowerCase().replace(/\s+/g, ".")}@enterprise-redrob.com`,
                      role: role.value,
                      organization: "Redrob India Runs Corp"
                    });
                  }}
                  className="p-1 text-[9px] font-bold rounded-lg border bg-white border-indigo-100 hover:bg-slate-900 hover:text-white transition-all text-center truncate text-indigo-800 capitalize select-none cursor-pointer"
                  title={role.desc}
                >
                  {role.value}
                </button>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
