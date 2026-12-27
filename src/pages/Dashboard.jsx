import { useState, useEffect } from "react";

import {
  BookOpen,
  Users,
  BookCheck,
  Library,
  ArrowUpRight
} from "lucide-react";

import StatCard from "../components/StatCard";

function Dashboard() {
  const [books, setBooks] = useState([]);
  const [studentCount, setStudentCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const getHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem("token")}`
  });

  // Safely fetch JSON from backend
  const fetchJSON = async (url) => {
    const response = await fetch(url, {
      headers: getHeaders()
    });

    const contentType = response.headers.get("content-type") || "";

    if (!contentType.includes("application/json")) {
      throw new Error(
        `Invalid response from ${url}. Check your backend route.`
      );
    }

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "API request failed.");
    }

    return data;
  };

  // Fetch dashboard information
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const [booksData, studentsData] = await Promise.all([
        fetchJSON("http://https://booksphere-backend-gz16.onrender.com/api/books"),
        fetchJSON("http://https://booksphere-backend-gz16.onrender.com/api/students")
      ]);

      const bookList = Array.isArray(booksData)
        ? booksData
        : booksData.books || booksData.data || [];

      setBooks(bookList);

      setStudentCount(
        studentsData.count ??
        studentsData.students?.length ??
        0
      );

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Calculate actual book statistics
  const totalBooks = books.length;

  const issuedBooks = books.filter(
    (book) => (book.status || "").toLowerCase() === "issued"
  ).length;

  const availableBooks = books.filter(
    (book) => (book.status || "").toLowerCase() === "available"
  ).length;

  // Latest five books
  const recentBooks = [...books]
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0) -
        new Date(a.createdAt || 0)
    )
    .slice(0, 5);

  return (
    <div className="dashboard-content">

      {error && (
        <div className="error-message">
          {error}
          <button onClick={fetchDashboardData}>
            Retry
          </button>
        </div>
      )}

      <div className="stats-grid">

        <StatCard
          title="Total Books"
          value={loading ? "..." : totalBooks}
          icon={BookOpen}
          color="#4169E1"
          description="Total books in library"
        />

        <StatCard
          title="Total Members"
          value={loading ? "..." : studentCount}
          icon={Users}
          color="#16A36A"
          description="Registered students"
        />

        <StatCard
          title="Issued Books"
          value={loading ? "..." : issuedBooks}
          icon={BookCheck}
          color="#E89A28"
          description="Currently borrowed"
        />

        <StatCard
          title="Available Books"
          value={loading ? "..." : availableBooks}
          icon={Library}
          color="#9254DE"
          description="Ready to issue"
        />

      </div>

      <section className="recent-books">

        <div className="section-header">

          <div>
            <h2>Recent Books</h2>
            <p>Recently added books in your library</p>
          </div>

          <button
            className="view-all-btn"
            onClick={fetchDashboardData}
          >
            Refresh <ArrowUpRight size={17} />
          </button>

        </div>

        <div className="table-container">

          <table>

            <thead>
              <tr>
                <th>BOOK TITLE</th>
                <th>AUTHOR</th>
                <th>CATEGORY</th>
                <th>STATUS</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="4">Loading books...</td>
                </tr>
              ) : recentBooks.length > 0 ? (

                recentBooks.map((book) => {

                  const status = (
                    book.status || "available"
                  ).toLowerCase();

                  return (
                    <tr key={book._id}>

                      <td className="book-title">
                        <div className="book-info">

                          {book.isbn && (
                            <img
                              className="book-cover"
                              src={`https://covers.openlibrary.org/b/isbn/${book.isbn}-M.jpg`}
                              alt={book.title}
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />
                          )}

                          <span>{book.title}</span>

                        </div>
                      </td>

                      <td>
                        {(book.authors || []).join(", ") || "N/A"}
                      </td>

                      <td>{book.category || "N/A"}</td>

                      <td>
                        <span
                          className={
                            status === "available"
                              ? "status-badge available"
                              : "status-badge issued"
                          }
                        >
                          {status}
                        </span>
                      </td>

                    </tr>
                  );
                })

              ) : (

                <tr>
                  <td colSpan="4">No books found.</td>
                </tr>

              )}

            </tbody>

          </table>

        </div>

      </section>

    </div>
  );
}

export default Dashboard;