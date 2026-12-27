
import { useEffect, useState } from "react";
import { ClipboardList, RefreshCw, Check, X } from "lucide-react";

const API_URL = "http://https://booksphere-backend-gz16.onrender.com/api/requests";

function RequestManagement() {
  const [requests, setRequests] = useState([]);
  const [remarks, setRemarks] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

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

  const reviewRequest = async (requestId, status) => {
    try {
      setError("");
      setMessage("");

      const response = await fetch(`${API_URL}/${requestId}/review`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`
        },
        body: JSON.stringify({
          status,
          remarks: remarks[requestId] || ""
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update request.");
      }

      setMessage(`Request ${status} successfully.`);
      await fetchRequests();
    } catch (err) {
      setError(err.message);
    }
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  return (
    <div className="dashboard-content">
      <div className="books-page-header">
        <div>
          <h2>Manage Book Requests</h2>
          <p>Review and manage student book requests.</p>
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
          <p>Total Requests</p>
          <h2>{loading ? "..." : requests.length}</h2>
        </div>
      </div>

      {message && <div className="success-message">{message}</div>}
      {error && <div className="error-message">{error}</div>}

      <section className="recent-books">
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>STUDENT ID</th>
                <th>BOOK TITLE</th>
                <th>AUTHOR</th>
                <th>REQUEST DATE</th>
                <th>STATUS</th>
                <th>REMARKS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7">Loading requests...</td>
                </tr>
              ) : requests.length > 0 ? (
                requests.map((request) => (
                  <tr key={request._id}>
                    <td>
                      {request.student?.studentId || "N/A"}
                    </td>

                    <td className="book-title">
                      {request.book?.title || "Book unavailable"}
                    </td>

                    <td>
                      {(request.book?.authors || []).join(", ") || "N/A"}
                    </td>

                    <td>{formatDate(request.requestedAt)}</td>

                    <td>
                      <span className={`status-badge ${
                        request.status === "approved"
                          ? "available"
                          : request.status === "pending"
                          ? "issued"
                          : "rejected"
                      }`}>
                        {request.status}
                      </span>
                    </td>

                    <td>
                      {request.status === "pending" ? (
                        <input
                          type="text"
                          placeholder="Add remarks"
                          value={remarks[request._id] || ""}
                          onChange={(e) =>
                            setRemarks({
                              ...remarks,
                              [request._id]: e.target.value
                            })
                          }
                        />
                      ) : (
                        request.remarks || "—"
                      )}
                    </td>

                    <td>
                      {request.status === "pending" ? (
                        <div className="request-actions">
                          <button
                            onClick={() =>
                              reviewRequest(request._id, "approved")
                            }
                            title="Approve request"
                          >
                            <Check size={17} />
                          </button>

                          <button
                            onClick={() =>
                              reviewRequest(request._id, "rejected")
                            }
                            title="Reject request"
                          >
                            <X size={17} />
                          </button>
                        </div>
                      ) : (
                        "Reviewed"
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7">No book requests found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default RequestManagement;
