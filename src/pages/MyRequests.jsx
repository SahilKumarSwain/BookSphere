
import { useState, useEffect } from "react";
import { ClipboardList, RefreshCw } from "lucide-react";

const API_URL = "http://https://booksphere-backend-gz16.onrender.com/api/requests/my-requests";

function MyRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchRequests = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load requests.");
      }

      setRequests(data.requests || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const getStatusClass = (status) => {
    if (status === "approved") return "available";
    if (status === "pending") return "issued";
    return "rejected";
  };

  return (
    <div className="dashboard-content">

      <div className="books-page-header">
        <div>
          <h2>My Requests</h2>
          <p>Track the status of your book requests.</p>
        </div>

        <button className="add-book-btn" onClick={fetchRequests}>
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="books-summary">
        <div className="books-summary-icon">
          <ClipboardList size={25} />
        </div>

        <div>
          <p>Total Book Requests</p>
          <h2>{loading ? "..." : requests.length}</h2>
        </div>
      </div>

      {error && (
        <div className="error-message">
          {error}
          <button onClick={fetchRequests}>Retry</button>
        </div>
      )}

      <section className="recent-books">
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>BOOK TITLE</th>
                <th>AUTHOR</th>
                <th>REQUEST DATE</th>
                <th>STATUS</th>
                <th>LIBRARIAN REMARKS</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5">Loading your requests...</td>
                </tr>
              ) : requests.length > 0 ? (
                requests.map((request) => (
                  <tr key={request._id}>
                    <td className="book-title">
                      {request.book?.title || "Book unavailable"}
                    </td>

                    <td>
                      {(request.book?.authors || []).join(", ") || "N/A"}
                    </td>

                    <td>{formatDate(request.requestedAt)}</td>

                    <td>
                      <span
                        className={`status-badge ${getStatusClass(request.status)}`}
                      >
                        {request.status}
                      </span>
                    </td>

                    <td>{request.remarks || "—"}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5">
                    You have not submitted any book requests yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

    </div>
  );
}

export default MyRequests;
