import React, {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";

//VALIDATION 

const trim = (value) => (typeof value === "string" ? value.trim() : value);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NAME_RE = /^[A-Za-z ]+$/;
const MOBILE_RE = /^\d{10}$/;
const UPPER_RE = /[A-Z]/;
const LOWER_RE = /[a-z]/;
const NUMBER_RE = /[0-9]/;
const SPECIAL_RE = /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/;

function validateEmail(value) {
  const v = trim(value);
  if (!v) return "Email is required.";
  if (!EMAIL_RE.test(v)) return "Enter a valid email address.";
  return "";
}

function validateLoginPassword(value) {
  if (!value) return "Password is required.";
  if (value.length < 8) return "Password must be at least 8 characters.";
  return "";
}

function validateSignupPassword(value) {
  if (!value) return "Password is required.";
  if (value.length < 8) return "Use at least 8 characters.";
  if (!UPPER_RE.test(value)) return "Add at least one uppercase letter.";
  if (!LOWER_RE.test(value)) return "Add at least one lowercase letter.";
  if (!NUMBER_RE.test(value)) return "Add at least one number.";
  if (!SPECIAL_RE.test(value)) return "Add at least one special character.";
  return "";
}

function validateConfirmPassword(password, confirm) {
  if (!confirm) return "Confirm your password.";
  if (confirm !== password) return "Passwords do not match.";
  return "";
}

function validateFullName(value) {
  const v = trim(value);
  if (!v) return "Full name is required.";
  if (v.length < 3) return "Name must be at least 3 characters.";
  if (!NAME_RE.test(v)) return "Name can only contain letters and spaces.";
  return "";
}

function validateMobile(value) {
  const v = trim(value);
  if (!v) return "Mobile number is required.";
  if (!MOBILE_RE.test(v)) return "Enter exactly 10 digits.";
  return "";
}

function validateTerms(checked) {
  return checked ? "" : "You must accept the Terms & Conditions.";
}

function getPasswordStrength(value) {
  if (!value) return { score: 0, label: "Empty" };
  let score = 0;
  if (value.length >= 8) score++;
  if (UPPER_RE.test(value) && LOWER_RE.test(value)) score++;
  if (NUMBER_RE.test(value)) score++;
  if (SPECIAL_RE.test(value)) score++;
  const labels = ["Very weak", "Weak", "Fair", "Good", "Strong"];
  return { score, label: labels[score] };
}

//TOAST 

const ToastContext = createContext(null);
let idCounter = 0;

function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timers = useRef({});

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    clearTimeout(timers.current[id]);
    delete timers.current[id];
  }, []);

  const showToast = useCallback(
    (message, type = "success", duration = 3200) => {
      const id = ++idCounter;
      setToasts((prev) => [...prev, { id, message, type }]);
      timers.current[id] = setTimeout(() => removeToast(id), duration);
      return id;
    },
    [removeToast]
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="fixed top-4 right-4 z-50 flex flex-col gap-2 w-[calc(100%-2rem)] max-w-sm"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className={[
              "flex items-start gap-3 rounded-lg border px-4 py-3 shadow-lg backdrop-blur-sm animate-toast-in",
              t.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                : "bg-rose-50 border-rose-200 text-rose-900",
            ].join(" ")}
          >
            <span className="mt-0.5 shrink-0">
              {t.type === "success" ? (
                <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                  <circle cx="10" cy="10" r="10" fill="#10B981" />
                  <path d="M6 10.5l2.5 2.5L14 7.5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                  <circle cx="10" cy="10" r="10" fill="#E11D48" />
                  <path d="M10 6v5" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
                  <circle cx="10" cy="13.5" r="1" fill="white" />
                </svg>
              )}
            </span>
            <p className="text-sm font-medium leading-snug flex-1">{t.message}</p>
            <button
              onClick={() => removeToast(t.id)}
              aria-label="Dismiss notification"
              className="text-current/60 hover:text-current transition-colors"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within a ToastProvider");
  return ctx;
}

//FORM FIELD 

const FormField = forwardRef(function FormField(
  { label, id, error, touched, valid, rightAdornment, className = "", ...inputProps },
  ref
) {
  const showError = touched && error;
  const showValid = touched && !error && valid;

  const borderClass = showError
    ? "border-rose-400 focus:ring-rose-200 focus:border-rose-500"
    : showValid
    ? "border-emerald-400 focus:ring-emerald-200 focus:border-emerald-500"
    : "border-stone-300 focus:ring-teal-100 focus:border-teal-600";

  return (
    <div className="w-full">
      <label htmlFor={id} className="block text-[13px] font-medium text-stone-600 mb-1.5">
        {label}
      </label>
      <div className="relative">
        <input
          ref={ref}
          id={id}
          className={[
            "w-full rounded-md border bg-white px-3.5 py-2.5 text-[15px] text-stone-900 placeholder:text-stone-400",
            "outline-none ring-4 ring-transparent transition-colors duration-150",
            rightAdornment ? "pr-10" : "",
            borderClass,
            className,
          ].join(" ")}
          aria-invalid={!!showError}
          aria-describedby={showError ? `${id}-error` : undefined}
          {...inputProps}
        />
        {rightAdornment && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-3">{rightAdornment}</div>
        )}
        {showValid && !rightAdornment && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
              <circle cx="10" cy="10" r="10" fill="#10B981" />
              <path d="M6 10.5l2.5 2.5L14 7.5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        )}
      </div>
      <div className="min-h-[18px] mt-1">
        {showError && (
          <p id={`${id}-error`} className="text-xs text-rose-600 font-medium">
            {error}
          </p>
        )}
      </div>
    </div>
  );
});

// PASSWORD TOGGLE 

function PasswordToggle({ visible, onToggle, targetId }) {
  return (
    <button
      type="button"
      tabIndex={-1}
      onClick={onToggle}
      aria-label={visible ? "Hide password" : "Show password"}
      aria-controls={targetId}
      className="text-stone-400 hover:text-stone-600 transition-colors"
    >
      {visible ? (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
          <path
            d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8M9.9 5.1A9.7 9.7 0 0112 5c5 0 9 4 10 7-.4 1.2-1.2 2.5-2.3 3.7M6.3 6.3C4.2 7.6 2.6 9.6 2 12c1 3 5 7 10 7 1.2 0 2.4-.2 3.5-.6"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
          <path
            d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      )}
    </button>
  );
}

// PASSWORD STRENGTH METER 

const BAR_COLORS = ["bg-stone-200", "bg-rose-400", "bg-amber-400", "bg-lime-500", "bg-emerald-500"];
const LABEL_COLORS = ["text-stone-400", "text-rose-600", "text-amber-600", "text-lime-700", "text-emerald-700"];

function PasswordStrengthMeter({ password }) {
  const { score, label } = getPasswordStrength(password);
  if (!password) return null;

  return (
    <div className="mt-2" aria-live="polite">
      <div className="flex gap-1">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className={[
              "h-1.5 flex-1 rounded-full transition-colors duration-200",
              i < score ? BAR_COLORS[score] : "bg-stone-150",
            ].join(" ")}
          />
        ))}
      </div>
      <p className={`mt-1 text-[11px] font-mono tracking-wide uppercase ${LABEL_COLORS[score]}`}>
        strength: {label}
      </p>
    </div>
  );
}

// LEDGER PANEL

function LedgerPanel({ eyebrow, title, blurb, completed, total }) {
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="relative flex flex-col justify-between h-full bg-[#101B33] text-[#F4F0E6] px-8 py-10 md:w-[280px] shrink-0 overflow-hidden">
      <div
        className="absolute inset-y-0 right-0 w-px bg-[repeating-linear-gradient(to_bottom,#F4F0E6_0,#F4F0E6_6px,transparent_6px,transparent_14px)] opacity-20"
        aria-hidden="true"
      />
      <div>
        <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#8FB8AD]">{eyebrow}</p>
        <h1 className="mt-3 text-3xl leading-tight" style={{ fontFamily: "'Fraunces', serif" }}>
          {title}
        </h1>
        <p className="mt-3 text-sm text-[#C9C4B6] leading-relaxed">{blurb}</p>
      </div>

      <div>
        <div className="flex items-baseline justify-between font-mono text-[11px] uppercase tracking-wide text-[#8FB8AD]">
          <span>Fields complete</span>
          <span>{completed}/{total}</span>
        </div>
        <div className="mt-2 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-[#5DCAA5] transition-all duration-300 ease-out"
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="mt-4 font-mono text-[10px] text-[#6B7593] leading-relaxed">
          NO. {String(pct).padStart(3, "0")}-A &middot; validated in real time
        </p>
      </div>
    </div>
  );
}

//LOGIN 

const loginInitialValues = { email: "", password: "" };
const LOGIN_FIELD_ORDER = ["email", "password"];

function Login({ onNavigateToSignup }) {
  const [values, setValues] = useState(loginInitialValues);
  const [touched, setTouched] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const fieldRefs = { email: emailRef, password: passwordRef };

  const { showToast } = useToast();

  const errors = useMemo(
    () => ({
      email: validateEmail(values.email),
      password: validateLoginPassword(values.password),
    }),
    [values]
  );

  const isValid = !errors.email && !errors.password;
  const completedCount = LOGIN_FIELD_ORDER.filter((k) => !errors[k]).length;

  const handleChange = (field) => (e) => {
    setValues((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleBlur = (field) => () => {
    setValues((prev) => ({ ...prev, [field]: trim(prev[field]) }));
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const focusFirstInvalid = () => {
    const firstInvalid = LOGIN_FIELD_ORDER.find((f) => errors[f]);
    if (firstInvalid && fieldRefs[firstInvalid]?.current) {
      fieldRefs[firstInvalid].current.focus();
    }
    return firstInvalid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    setTouched({ email: true, password: true });

    if (!isValid) {
      const firstInvalidField = focusFirstInvalid();
      // Show the *specific* validation message in the toast, not a generic one.
      const specificMessage = errors[firstInvalidField] || "Please fix the errors before continuing.";
      showToast(specificMessage, "error");
      return;
    }

    setSubmitting(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1400));
      showToast("Logged in successfully.", "success");
      setValues(loginInitialValues);
      setTouched({});
    } catch (err) {
      showToast("Something went wrong. Please try again.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#F4F0E6] px-4 py-10">
      <div className="w-full max-w-3xl rounded-2xl shadow-xl overflow-hidden flex flex-col md:flex-row bg-white">
        <LedgerPanel
          eyebrow="Account access"
          title="Welcome back"
          blurb="Sign in to pick up right where you left off. Your session is validated as you type, not just on submit."
          completed={completedCount}
          total={2}
        />

        <div className="flex-1 px-6 py-10 sm:px-10">
          <div className="max-w-sm mx-auto">
            <h2 className="text-xl font-semibold text-stone-900">Log in</h2>
            <p className="mt-1 text-sm text-stone-500">Enter your credentials to continue.</p>

            <form className="mt-8 space-y-5" onSubmit={handleSubmit} noValidate>
              <FormField
                ref={emailRef}
                id="login-email"
                label="Email address"
                type="email"
                placeholder="name@company.com"
                value={values.email}
                onChange={handleChange("email")}
                onBlur={handleBlur("email")}
                error={errors.email}
                touched={touched.email}
                valid={!errors.email}
                autoComplete="email"
              />

              <FormField
                ref={passwordRef}
                id="login-password"
                label="Password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={values.password}
                onChange={handleChange("password")}
                onBlur={handleBlur("password")}
                error={errors.password}
                touched={touched.password}
                valid={!errors.password}
                autoComplete="current-password"
                rightAdornment={
                  <PasswordToggle
                    visible={showPassword}
                    onToggle={() => setShowPassword((v) => !v)}
                    targetId="login-password"
                  />
                }
              />

              <button
                type="submit"
                disabled={!isValid || submitting}
                className={[
                  "w-full rounded-md py-2.5 text-sm font-semibold transition-all duration-150",
                  "flex items-center justify-center gap-2",
                  !isValid || submitting
                    ? "bg-stone-200 text-stone-400 cursor-not-allowed"
                    : "bg-[#0F6E56] text-white hover:bg-[#0C5A46] active:scale-[0.99]",
                ].join(" ")}
              >
                {submitting && (
                  <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" opacity="0.25" />
                    <path d="M22 12a10 10 0 00-10-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                  </svg>
                )}
                {submitting ? "Logging in..." : "Log in"}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-stone-500">
              Don&apos;t have an account?{" "}
              <button
                type="button"
                onClick={onNavigateToSignup}
                className="font-semibold text-[#0F6E56] hover:underline"
              >
                Sign up
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

//SIGNUP 

const signupInitialValues = {
  fullName: "",
  email: "",
  mobile: "",
  password: "",
  confirmPassword: "",
  terms: false,
};

const FIELD_ORDER = ["fullName", "email", "mobile", "password", "confirmPassword", "terms"];

function Signup({ onNavigateToLogin }) {
  const [values, setValues] = useState(signupInitialValues);
  const [touched, setTouched] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { showToast } = useToast();

  const refs = {
    fullName: useRef(null),
    email: useRef(null),
    mobile: useRef(null),
    password: useRef(null),
    confirmPassword: useRef(null),
    terms: useRef(null),
  };

  const errors = useMemo(
    () => ({
      fullName: validateFullName(values.fullName),
      email: validateEmail(values.email),
      mobile: validateMobile(values.mobile),
      password: validateSignupPassword(values.password),
      confirmPassword: validateConfirmPassword(values.password, values.confirmPassword),
      terms: validateTerms(values.terms),
    }),
    [values]
  );

  const isValid = FIELD_ORDER.every((f) => !errors[f]);
  const completedCount = FIELD_ORDER.filter((f) => !errors[f]).length;

  const handleChange = (field) => (e) => {
    const raw = field === "terms" ? e.target.checked : e.target.value;
    setValues((prev) => ({ ...prev, [field]: raw }));
  };

  const handleBlur = (field) => () => {
    setValues((prev) => {
      if (typeof prev[field] === "string") {
        return { ...prev, [field]: trim(prev[field]) };
      }
      return prev;
    });
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const focusFirstInvalid = () => {
    const firstInvalid = FIELD_ORDER.find((f) => errors[f]);
    if (firstInvalid && refs[firstInvalid]?.current) {
      refs[firstInvalid].current.focus();
    }
    return firstInvalid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    setTouched(FIELD_ORDER.reduce((acc, f) => ({ ...acc, [f]: true }), {}));

    if (!isValid) {
      const firstInvalidField = focusFirstInvalid();
      // Show the *specific* validation message in the toast, not a generic one.
      const specificMessage = errors[firstInvalidField] || "Please fix the errors before continuing.";
      showToast(specificMessage, "error");
      return;
    }

    setSubmitting(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1400));
      showToast("Account created successfully.", "success");
      setValues(signupInitialValues);
      setTouched({});
    } catch (err) {
      showToast("Something went wrong. Please try again.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#F4F0E6] px-4 py-10">
      <div className="w-full max-w-4xl rounded-2xl shadow-xl overflow-hidden flex flex-col md:flex-row bg-white">
        <LedgerPanel
          eyebrow="New account"
          title="Create your account"
          blurb="A few details to get set up. Every field checks itself as you go, so nothing surprises you at the end."
          completed={completedCount}
          total={FIELD_ORDER.length}
        />

        <div className="flex-1 px-6 py-10 sm:px-10">
          <div className="max-w-md mx-auto">
            <h2 className="text-xl font-semibold text-stone-900">Sign up</h2>
            <p className="mt-1 text-sm text-stone-500">It only takes a minute.</p>

            <form className="mt-8 space-y-5" onSubmit={handleSubmit} noValidate>
              <FormField
                ref={refs.fullName}
                id="signup-fullname"
                label="Full name"
                type="text"
                placeholder="Jordan Avery"
                value={values.fullName}
                onChange={handleChange("fullName")}
                onBlur={handleBlur("fullName")}
                error={errors.fullName}
                touched={touched.fullName}
                valid={!errors.fullName}
                autoComplete="name"
              />

              <FormField
                ref={refs.email}
                id="signup-email"
                label="Email address"
                type="email"
                placeholder="name@company.com"
                value={values.email}
                onChange={handleChange("email")}
                onBlur={handleBlur("email")}
                error={errors.email}
                touched={touched.email}
                valid={!errors.email}
                autoComplete="email"
              />

              <FormField
                ref={refs.mobile}
                id="signup-mobile"
                label="Mobile number"
                type="tel"
                inputMode="numeric"
                placeholder="9876543210"
                value={values.mobile}
                onChange={(e) => {
                  const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 10);
                  setValues((prev) => ({ ...prev, mobile: digitsOnly }));
                }}
                onBlur={handleBlur("mobile")}
                error={errors.mobile}
                touched={touched.mobile}
                valid={!errors.mobile}
                autoComplete="tel"
              />

              <div>
                <FormField
                  ref={refs.password}
                  id="signup-password"
                  label="Password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a strong password"
                  value={values.password}
                  onChange={handleChange("password")}
                  onBlur={handleBlur("password")}
                  error={errors.password}
                  touched={touched.password}
                  valid={!errors.password}
                  autoComplete="new-password"
                  rightAdornment={
                    <PasswordToggle
                      visible={showPassword}
                      onToggle={() => setShowPassword((v) => !v)}
                      targetId="signup-password"
                    />
                  }
                />
                <PasswordStrengthMeter password={values.password} />
              </div>

              <FormField
                ref={refs.confirmPassword}
                id="signup-confirm-password"
                label="Confirm password"
                type={showConfirm ? "text" : "password"}
                placeholder="Re-enter your password"
                value={values.confirmPassword}
                onChange={handleChange("confirmPassword")}
                onBlur={handleBlur("confirmPassword")}
                error={errors.confirmPassword}
                touched={touched.confirmPassword}
                valid={!errors.confirmPassword}
                autoComplete="new-password"
                rightAdornment={
                  <PasswordToggle
                    visible={showConfirm}
                    onToggle={() => setShowConfirm((v) => !v)}
                    targetId="signup-confirm-password"
                  />
                }
              />

              <div>
                <label className="flex items-start gap-2.5 cursor-pointer select-none">
                  <input
                    ref={refs.terms}
                    type="checkbox"
                    checked={values.terms}
                    onChange={handleChange("terms")}
                    onBlur={handleBlur("terms")}
                    className="mt-0.5 h-4 w-4 rounded border-stone-300 text-[#0F6E56] focus:ring-teal-200"
                  />
                  <span className="text-sm text-stone-600">
                    I agree to the <span className="font-medium text-stone-800 underline">Terms &amp; Conditions</span> and{" "}
                    <span className="font-medium text-stone-800 underline">Privacy Policy</span>.
                  </span>
                </label>
                <div className="min-h-[18px] mt-1">
                  {touched.terms && errors.terms && (
                    <p className="text-xs text-rose-600 font-medium">{errors.terms}</p>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={!isValid || submitting}
                className={[
                  "w-full rounded-md py-2.5 text-sm font-semibold transition-all duration-150",
                  "flex items-center justify-center gap-2",
                  !isValid || submitting
                    ? "bg-stone-200 text-stone-400 cursor-not-allowed"
                    : "bg-[#0F6E56] text-white hover:bg-[#0C5A46] active:scale-[0.99]",
                ].join(" ")}
              >
                {submitting && (
                  <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" opacity="0.25" />
                    <path d="M22 12a10 10 0 00-10-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                  </svg>
                )}
                {submitting ? "Creating account..." : "Create account"}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-stone-500">
              Already have an account?{" "}
              <button
                type="button"
                onClick={onNavigateToLogin}
                className="font-semibold text-[#0F6E56] hover:underline"
              >
                Log in
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

//APP 

export default function App() {
  const [page, setPage] = useState("login");

  return (
    <ToastProvider>
      {page === "login" ? (
        <Login onNavigateToSignup={() => setPage("signup")} />
      ) : (
        <Signup onNavigateToLogin={() => setPage("login")} />
      )}
    </ToastProvider>
  );
}