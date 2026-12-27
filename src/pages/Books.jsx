import { useState, useEffect } from "react";
import {
  Search,
  Plus,
  BookOpen,
  Pencil,
  Trash2,
  X
} from "lucide-react";

const API_URL = "http://https://booksphere-backend-gz16.onrender.com/api/books";

const emptyForm = {
  title: "",
  author: "",
  category: "",
  isbn: "",
  accessionNumber: ""
};

function Books() {
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const getHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("token")}`
  });

  // Fetch books from MongoDB
  const fetchBooks = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL, {
        headers: getHeaders()
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load books.");
      }

      const bookList = Array.isArray(data)
        ? data
        : data.books || data.data || [];

      setBooks(bookList);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  const filteredBooks = books.filter((book) =>
    `${book.title || ""} ${(book.authors || []).join(" ")} ${book.category || ""} ${book.isbn || ""} ${book.accessionNumber || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const openAddForm = () => {
    setEditingId(null);
    setFormData(emptyForm);
    setShowForm(true);
  };

  const openEditForm = (book) => {
    setEditingId(book._id);

    setFormData({
      title: book.title || "",
      author: (book.authors || []).join(", "),
      category: book.category || "",
      isbn: book.isbn || "",
      accessionNumber: book.accessionNumber || ""
    });

    setShowForm(true);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // Add or update book
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setError("");

      const payload = {
        title: formData.title.trim(),
        authors: formData.author
          .split(",")
          .map((name) => name.trim())
          .filter(Boolean),
        category: formData.category.trim(),
        isbn: formData.isbn.trim(),
        accessionNumber: formData.accessionNumber.trim()
      };

      const isEditing = editingId !== null;

      const response = await fetch(
        isEditing
          ? `${API_URL}/${editingId}`
          : API_URL,
        {
          method: isEditing ? "PUT" : "POST",
          headers: getHeaders(),
          body: JSON.stringify(payload)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save book.");
      }

      setShowForm(false);
      setFormData(emptyForm);
      setEditingId(null);

      await fetchBooks();

      alert(
        isEditing
          ? "Book updated successfully!"
          : "Book added successfully!"
      );
    } catch (err) {
      setError(err.message);
    }
  };

  // Delete book
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this book?"
    );

    if (!confirmed) return;

    try {
      setError("");

      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: getHeaders()
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete book.");
      }

      await fetchBooks();

      alert("Book deleted successfully!");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="dashboard-content">

      <div className="books-page-header">
        <div>
          <h2>Manage Books</h2>
          <p>View and manage your library book collection.</p>
        </div>

        <button className="add-book-btn" onClick={openAddForm}>
          <Plus size={18} />
          Add New Book
        </button>
      </div>

      {error && (
        <div className="error-message">
          {error}
          <button onClick={fetchBooks}>Retry</button>
        </div>
      )}

      <div className="books-summary">
        <div className="books-summary-icon">
          <BookOpen size={25} />
        </div>

        <div>
          <p>Total Books Listed</p>
          <h2>{books.length}</h2>
        </div>
      </div>

      <section className="recent-books books-table-section">

        <div className="books-toolbar">
          <h3>Book Collection</h3>

          <div className="books-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search books or authors..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>BOOK</th>
                <th>AUTHOR</th>
                <th>CATEGORY</th>
                <th>ISBN</th>
                <th>ACCESSION NO.</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="empty-books">
                    Loading books...
                  </td>
                </tr>
              ) : filteredBooks.length > 0 ? (
                filteredBooks.map((book) => {
                  const bookId = book._id;

                  const status = (
                    book.status || "available"
                  ).toLowerCase();

                  return (
                    <tr key={bookId}>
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

                      <td>{book.isbn || "N/A"}</td>

                      <td>{book.accessionNumber}</td>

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

                      <td>
                        <div className="book-actions">
                          <button
                            title="Edit book"
                            onClick={() => openEditForm(book)}
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            title="Delete book"
                            onClick={() => handleDelete(bookId)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="7" className="empty-books">
                    No books found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {showForm && (
        <div className="book-modal-overlay">
          <div className="book-modal">

            <div className="book-modal-header">
              <div>
                <h2>
                  {editingId ? "Edit Book" : "Add New Book"}
                </h2>

                <p>Enter the book information below.</p>
              </div>

              <button
                className="close-modal-btn"
                onClick={() => setShowForm(false)}
                type="button"
              >
                <X size={20} />
              </button>
            </div>

            <form className="book-form" onSubmit={handleSubmit}>
              <div className="book-form-grid">
                <label>
                  Title
                  <input
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label>
                  Author
                  <input
                    name="author"
                    value={formData.author}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label>
                  Category
                  <input
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                  />
                </label>

                <label>
                  ISBN
                  <input
                    name="isbn"
                    value={formData.isbn}
                    onChange={handleChange}
                  />
                </label>

                <label>
                  Accession Number
                  <input
                    name="accessionNumber"
                    value={formData.accessionNumber}
                    onChange={handleChange}
                  />
                </label>
              </div>

              <div className="book-form-actions">
                <button
                  type="button"
                  className="cancel-book-btn"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="save-book-btn">
                  {editingId ? "Save Changes" : "Add Book"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Books;