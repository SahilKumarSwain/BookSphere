
const axios = require("axios");

const searchOpenLibrary = async (query) => {
  try {
    const response = await axios.get(
      "https://openlibrary.org/search.json",
      {
        params: {
          q: query,
          limit: 10
        },
        timeout: 10000
      }
    );

    return response.data.docs.map((book) => ({
      title: book.title || "",
      authors: book.author_name || [],
      isbn: book.isbn?.[0] || "",
      publisher: book.publisher?.[0] || "",
      publishedYear: book.first_publish_year || null,
      openLibraryWorkId: book.key || "",
      coverId: book.cover_i || null
    }));
  } catch (error) {
    throw new Error("Unable to fetch books from Open Library.");
  }
};

module.exports = {
  searchOpenLibrary
};
