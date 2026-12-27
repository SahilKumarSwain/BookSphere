
import { useState } from "react";

import IssueBooks from "./pages/IssueBooks";
import ReturnBooks from "./pages/ReturnBooks";
import OverdueBooks from "./pages/OverdueBooks";
import Reports from "./pages/Reports";

import Sidebar from "./components/Sidebar";
import Header from "./components/Header";

import Dashboard from "./pages/Dashboard";
import Books from "./pages/Books";
import Members from "./pages/Members";
import Login from "./pages/Login";
import Settings from "./pages/Settings";
import BrowseBooks from "./pages/BrowseBooks";
import MyBooks from "./pages/MyBooks";
import MyFines from "./pages/MyFines";
import MyProfile from "./pages/MyProfile";
import StudentDashboard from "./pages/StudentDashboard";
import MyRequests from "./pages/MyRequests";
import RequestManagement from "./pages/RequestManagement";
import BookAcquisitionManagement from "./pages/BookAcquisitionManagement";

import "./App.css";

function App() {
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");

    if (token && savedUser) {
      try {
        return JSON.parse(savedUser);
      } catch {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        return null;
      }
    }

    return null;
  });

  const [activePage, setActivePage] = useState("Dashboard");

  const handleLogin = (loggedInUser) => {
    setUser(loggedInUser);
    setActivePage("Dashboard");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("rememberedEmail");

    setUser(null);
    setActivePage("Dashboard");
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="app">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        user={user}
      />

      <div className="main-area">
        <Header
          user={user}
          onLogout={handleLogout}
        />

        {activePage === "Dashboard" && (
          user.role === "student" ? (
            <StudentDashboard
              user={user}
              onNavigate={setActivePage}
            />
          ) : (
            <Dashboard />
          )
        )}

        {activePage === "Manage Books" && <Books />}

        {activePage === "Browse Books" && <BrowseBooks />}

        {activePage === "My Books" && <MyBooks />}

        {activePage === "My Fines" && <MyFines />}

        {activePage === "My Requests" && <MyRequests />}

        {activePage === "Manage Requests" && <RequestManagement />}

        {activePage === "Manage Book Suggestions" && (
          <BookAcquisitionManagement />
        )}

        {activePage === "My Profile" && <MyProfile />}

        {activePage === "Manage Members" && <Members />}

        {activePage === "Issue Books" && <IssueBooks />}

        {activePage === "Return Books" && <ReturnBooks />}

        {activePage === "Overdue Books" && <OverdueBooks />}

        {activePage === "Reports" && <Reports />}

        {activePage === "Settings" && <Settings />}
      </div>
    </div>
  );
}

export default App;
