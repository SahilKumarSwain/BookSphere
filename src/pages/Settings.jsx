
import { useEffect, useState } from "react";
import {
  User,
  Lock,
  Bell,
  Library,
  Palette,
  Database,
  Monitor,
  Save,
  Moon,
  Sun,
  ShieldCheck,
  RefreshCw,
  Eye,
  EyeOff
} from "lucide-react";

const defaultSettings = {
  adminName: "Admin",
  email: "",
  libraryName: "BookSphere Library",
  phone: "",
  address: "",
  overdueNotifications: true,
  issueNotifications: true,
  returnNotifications: true,
  darkMode: false,
};

export default function Settings() {
  const [settings, setSettings] = useState(defaultSettings);
  const [saved, setSaved] = useState(false);

  // Change Password States
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  useEffect(() => {
    try {
      const stored = localStorage.getItem("booksphereSettings");

      if (stored) {
        setSettings({ ...defaultSettings, ...JSON.parse(stored) });
      }
    } catch {
      console.error("Could not load saved settings.");
    }
  }, []);

  const updateSetting = (field, value) => {
    setSettings((prev) => ({ ...prev, [field]: value }));
    setSaved(false);
  };

  const handleSave = () => {
    localStorage.setItem("booksphereSettings", JSON.stringify(settings));
    setSaved(true);
  };

  // Change Password Function
  const handleChangePassword = async (e) => {
    e.preventDefault();

    setPasswordMessage("");
    setPasswordError("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError("Please fill in all password fields.");
      return;
    }

    if (newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirm password do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      setPasswordError("New password must be different from current password.");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      setPasswordError("Your session has expired. Please log in again.");
      return;
    }

    try {
      setPasswordLoading(true);

      const response = await fetch(
        "http://https://booksphere-backend-gz16.onrender.com/api/auth/change-password",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            currentPassword,
            newPassword,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Password change failed.");
      }

      setPasswordMessage(
        data.message || "Password changed successfully!"
      );

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      setShowCurrentPassword(false);
      setShowNewPassword(false);
      setShowConfirmPassword(false);

    } catch (error) {
      setPasswordError(
        error.message || "Something went wrong. Please try again."
      );
    } finally {
      setPasswordLoading(false);
    }
  };

  const dark = settings.darkMode;

  const colors = {
    background: dark ? "#101c18" : "#f3f7f4",
    card: dark ? "#1b2b24" : "#ffffff",
    text: dark ? "#edf7ef" : "#183b2b",
    muted: dark ? "#a9bcb0" : "#718477",
    border: dark ? "#34483c" : "#e1eae3",
    green: "#28764b",
    lightGreen: dark ? "#244b35" : "#e8f4eb",
  };

  const cardStyle = {
    background: colors.card,
    border: `1px solid ${colors.border}`,
    borderRadius: "16px",
    padding: "24px",
    marginBottom: "22px",
    color: colors.text,
    boxShadow: "0 4px 15px rgba(20,60,35,0.04)",
  };

  const inputStyle = {
    width: "100%",
    padding: "12px 14px",
    border: `1px solid ${colors.border}`,
    borderRadius: "9px",
    background: dark ? "#14231b" : "#f9fcf9",
    color: colors.text,
    fontSize: "14px",
    outline: "none",
    boxSizing: "border-box",
    marginTop: "8px",
  };

  const labelStyle = {
    display: "block",
    fontWeight: "600",
    fontSize: "13px",
    color: colors.text,
    marginTop: "17px",
  };

  const headingStyle = {
    fontSize: "17px",
    fontWeight: "700",
    margin: 0,
    color: colors.text,
  };

  const toggle = (label, description, field) => (
    <div
      key={field}
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: "15px",
        padding: "15px 0",
        borderBottom: `1px solid ${colors.border}`,
      }}
    >
      <div>
        <div style={{ fontWeight: "600", fontSize: "14px" }}>
          {label}
        </div>

        <div
          style={{
            fontSize: "12px",
            color: colors.muted,
            marginTop: "4px"
          }}
        >
          {description}
        </div>
      </div>

      <input
        type="checkbox"
        checked={settings[field]}
        onChange={(e) => updateSetting(field, e.target.checked)}
        style={{
          width: "19px",
          height: "19px",
          accentColor: colors.green,
          cursor: "pointer",
          flexShrink: 0,
        }}
      />
    </div>
  );

  const sectionTitle = (Icon, title, subtitle) => (
    <div style={{ display: "flex", alignItems: "center", gap: "13px" }}>
      <div
        style={{
          width: "43px",
          height: "43px",
          borderRadius: "12px",
          background: colors.lightGreen,
          color: colors.green,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Icon size={21} />
      </div>

      <div>
        <h2 style={headingStyle}>{title}</h2>

        <p
          style={{
            margin: "5px 0 0",
            color: colors.muted,
            fontSize: "12px"
          }}
        >
          {subtitle}
        </p>
      </div>
    </div>
  );

  // Reusable Password Input
  const passwordInput = (
    label,
    value,
    setValue,
    visible,
    setVisible,
    placeholder
  ) => (
    <>
      <label style={labelStyle}>{label}</label>

      <div style={{ position: "relative" }}>
        <input
          style={{ ...inputStyle, paddingRight: "45px" }}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
        />

        <button
          type="button"
          onClick={() => setVisible(!visible)}
          aria-label={visible ? "Hide password" : "Show password"}
          style={{
            position: "absolute",
            right: "12px",
            top: "18px",
            border: "none",
            background: "transparent",
            color: colors.muted,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "4px",
          }}
        >
          {visible ? <EyeOff size={19} /> : <Eye size={19} />}
        </button>
      </div>
    </>
  );

  return (
    <div
      style={{
        minHeight: "100vh",
        padding: "28px",
        background: colors.background,
        color: colors.text,
        boxSizing: "border-box",
      }}
    >
      {/* Header */}
      <div
        style={{
          background: "linear-gradient(120deg, #174b31, #358357)",
          padding: "30px",
          borderRadius: "18px",
          color: "white",
          marginBottom: "26px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "13px" }}>
          <Library size={34} />

          <div>
            <h1 style={{ margin: 0, fontSize: "27px" }}>
              BookSphere Settings
            </h1>

            <p
              style={{
                margin: "7px 0 0",
                opacity: 0.85,
                fontSize: "14px"
              }}
            >
              Manage your library, account and system preferences.
            </p>
          </div>
        </div>
      </div>

      {/* Settings Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))",
          gap: "20px",
        }}
      >
        {/* Profile Settings */}
        <section style={cardStyle}>
          {sectionTitle(
            User,
            "Profile Settings",
            "Manage administrator information"
          )}

          <label style={labelStyle}>Admin Name</label>

          <input
            style={inputStyle}
            value={settings.adminName}
            onChange={(e) => updateSetting("adminName", e.target.value)}
          />

          <label style={labelStyle}>Email Address</label>

          <input
            style={inputStyle}
            type="email"
            value={settings.email}
            onChange={(e) => updateSetting("email", e.target.value)}
          />
        </section>

        {/* Library Information */}
        <section style={cardStyle}>
          {sectionTitle(
            Library,
            "Library Information",
            "Your library contact details"
          )}

          <label style={labelStyle}>Library Name</label>

          <input
            style={inputStyle}
            value={settings.libraryName}
            onChange={(e) => updateSetting("libraryName", e.target.value)}
          />

          <label style={labelStyle}>Contact Number</label>

          <input
            style={inputStyle}
            value={settings.phone}
            onChange={(e) => updateSetting("phone", e.target.value)}
          />

          <label style={labelStyle}>Library Address</label>

          <textarea
            style={inputStyle}
            rows="3"
            value={settings.address}
            onChange={(e) => updateSetting("address", e.target.value)}
          />
        </section>

        {/* Notifications */}
        <section style={cardStyle}>
          {sectionTitle(
            Bell,
            "Notification Settings",
            "Choose which alerts you receive"
          )}

          {toggle(
            "Overdue Book Alerts",
            "Notifications for overdue books",
            "overdueNotifications"
          )}

          {toggle(
            "Book Issue Alerts",
            "Notifications when books are issued",
            "issueNotifications"
          )}

          {toggle(
            "Book Return Alerts",
            "Notifications when books are returned",
            "returnNotifications"
          )}
        </section>

        {/* Appearance */}
        <section style={cardStyle}>
          {sectionTitle(
            Palette,
            "Appearance Settings",
            "Customize your dashboard theme"
          )}

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "20px 0",
              gap: "10px",
            }}
          >
            <div>
              <strong style={{ fontSize: "14px" }}>
                {dark ? "Dark Mode" : "Light Mode"}
              </strong>

              <p
                style={{
                  color: colors.muted,
                  fontSize: "12px",
                  margin: "5px 0 0"
                }}
              >
                Switch your Settings page appearance.
              </p>
            </div>

            <button
              onClick={() => updateSetting("darkMode", !dark)}
              style={{
                background: colors.green,
                color: "white",
                border: "none",
                borderRadius: "9px",
                padding: "10px 15px",
                display: "flex",
                alignItems: "center",
                gap: "8px",
                cursor: "pointer",
              }}
            >
              {dark ? <Sun size={17} /> : <Moon size={17} />}
              {dark ? "Light" : "Dark"}
            </button>
          </div>
        </section>

        {/* Security Settings */}
        <section style={cardStyle}>
          {sectionTitle(
            Lock,
            "Security Settings",
            "Change your account password"
          )}

          <form onSubmit={handleChangePassword}>
            {passwordInput(
              "Current Password",
              currentPassword,
              setCurrentPassword,
              showCurrentPassword,
              setShowCurrentPassword,
              "Enter current password"
            )}

            {passwordInput(
              "New Password",
              newPassword,
              setNewPassword,
              showNewPassword,
              setShowNewPassword,
              "Enter new password"
            )}

            {passwordInput(
              "Confirm New Password",
              confirmPassword,
              setConfirmPassword,
              showConfirmPassword,
              setShowConfirmPassword,
              "Confirm new password"
            )}

            {passwordError && (
              <p
                style={{
                  color: "#dc2626",
                  fontSize: "13px",
                  marginTop: "12px"
                }}
              >
                {passwordError}
              </p>
            )}

            {passwordMessage && (
              <p
                style={{
                  color: "#28764b",
                  fontSize: "13px",
                  marginTop: "12px"
                }}
              >
                {passwordMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={passwordLoading}
              style={{
                marginTop: "18px",
                background: colors.green,
                color: "white",
                border: "none",
                borderRadius: "9px",
                padding: "12px 18px",
                fontWeight: "600",
                cursor: passwordLoading ? "not-allowed" : "pointer",
                opacity: passwordLoading ? 0.7 : 1,
              }}
            >
              {passwordLoading
                ? "Changing Password..."
                : "Change Password"}
            </button>
          </form>

          <div
            style={{
              background: colors.lightGreen,
              padding: "13px",
              borderRadius: "9px",
              display: "flex",
              alignItems: "center",
              gap: "10px",
              color: colors.green,
              fontSize: "13px",
              marginTop: "18px",
            }}
          >
            <ShieldCheck size={20} />
            Your password is verified securely by the backend.
          </div>
        </section>

        {/* Backup & Restore */}
        <section style={cardStyle}>
          {sectionTitle(
            Database,
            "Backup & Restore",
            "Protect your library data"
          )}

          <p
            style={{
              fontSize: "13px",
              color: colors.muted,
              lineHeight: 1.6
            }}
          >
            Database backup and restore will be connected to your MongoDB
            backend in the next integration step.
          </p>

          <div
            style={{
              background: colors.lightGreen,
              padding: "13px",
              borderRadius: "9px",
              color: colors.green,
              fontSize: "13px",
            }}
          >
            <RefreshCw
              size={18}
              style={{
                verticalAlign: "middle",
                marginRight: "8px"
              }}
            />
            Backend integration required.
          </div>
        </section>

        {/* System Information */}
        <section style={cardStyle}>
          {sectionTitle(
            Monitor,
            "System Information",
            "BookSphere application details"
          )}

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "13px 0",
              borderBottom: `1px solid ${colors.border}`
            }}
          >
            <span style={{ color: colors.muted, fontSize: "13px" }}>
              Application
            </span>

            <strong style={{ fontSize: "13px" }}>
              BookSphere
            </strong>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "13px 0"
            }}
          >
            <span style={{ color: colors.muted, fontSize: "13px" }}>
              Version
            </span>

            <strong style={{ fontSize: "13px" }}>
              1.0.0
            </strong>
          </div>
        </section>
      </div>

      {/* Save Settings */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "15px",
          flexWrap: "wrap",
          marginTop: "8px",
        }}
      >
        <button
          onClick={handleSave}
          style={{
            background: "#28764b",
            color: "white",
            padding: "13px 25px",
            border: "none",
            borderRadius: "10px",
            fontWeight: "700",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "9px",
          }}
        >
          <Save size={18} />
          Save Settings
        </button>

        {saved && (
          <span
            style={{
              color: "#28764b",
              fontWeight: "600",
              fontSize: "14px"
            }}
          >
            Settings saved successfully!
          </span>
        )}
      </div>
    </div>
  );
}
