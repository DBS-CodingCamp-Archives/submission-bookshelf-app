const dataBooks = [];
const STORAGE_KEY = 'BOOKSHELF_APPS';
const RENDER_EVENT = 'render-book';
const SAVED_EVENT = 'saved-book';

const incompleteBookList = document.getElementById('incompleteBookList');
const completeBookList = document.getElementById('completeBookList');
const searchBook = document.getElementById('searchBook');

document.addEventListener('DOMContentLoaded', () => {
  const bookForm = document.getElementById('bookForm');
  const bookFormIsComplete = document.getElementById('bookFormIsComplete');

  bookForm.addEventListener('submit', (event) => {
    event.preventDefault();
    addBook();
  });

  searchBook.addEventListener('submit', (event) => {
    event.preventDefault();
    const query = document.getElementById('searchBookTitle').value.trim();
    document.dispatchEvent(
      new CustomEvent(RENDER_EVENT, { detail: { query } }),
    );
  });

  bookFormIsComplete.addEventListener('change', updateSubmitButtonLabel);
  incompleteBookList.addEventListener('click', handleActionButton);
  completeBookList.addEventListener('click', handleActionButton);

  document.addEventListener(RENDER_EVENT, (event) => {
    const searchQuery =
      event.detail?.query ??
      document.getElementById('searchBookTitle').value.trim();

    renderBooks(searchQuery);
  });

  if (isSupportStorage()) {
    loadDataFromStorage();
  }
});

function isSupportStorage() {
  const alertMessage = document.getElementById('alertMessage');
  if (typeof Storage === undefined) {
    alertMessage.innerText = 'Browser kamu tidak mendukung local storage';
    return false;
  }
  return true;
}

function generateId() {
  return +new Date().getTime();
}

function generateBookObject(id, title, author, year, isComplete) {
  return {
    id,
    title,
    author,
    year,
    isComplete,
  };
}

function addBook() {
  const bookFormTitle = document.getElementById('bookFormTitle').value;
  const bookFormAuthor = document.getElementById('bookFormAuthor').value;
  const bookFormYear = Number(document.getElementById('bookFormYear').value);
  const bookFormIsComplete =
    document.getElementById('bookFormIsComplete').checked;

  const idBook = generateId();
  const bookObject = generateBookObject(
    idBook,
    bookFormTitle,
    bookFormAuthor,
    bookFormYear,
    bookFormIsComplete,
  );
  dataBooks.push(bookObject);
  document.getElementById('bookForm').reset();

  saveData();
  document.dispatchEvent(new Event(RENDER_EVENT));
}

function saveData() {
  if (isSupportStorage()) {
    const parsed = JSON.stringify(dataBooks);
    localStorage.setItem(STORAGE_KEY, parsed);
    document.dispatchEvent(new Event(SAVED_EVENT));
  }
}

function updateSubmitButtonLabel() {
  const isComplete = document.getElementById('bookFormIsComplete').checked;
  const submitButton = document.getElementById('bookFormSubmit');
  const buttonSpan = submitButton.querySelector('span');

  buttonSpan.innerText = isComplete ? 'Selesai dibaca' : 'Belum selesai dibaca';
}

function loadDataFromStorage() {
  const serializedData = localStorage.getItem(STORAGE_KEY);
  const data = JSON.parse(serializedData);

  if (data !== null) {
    for (const book of data) {
      dataBooks.push(book);
    }
  }
  document.dispatchEvent(new Event(RENDER_EVENT));
}

function renderBooks(query = '') {
  incompleteBookList.innerHTML = '';
  completeBookList.innerHTML = '';

  const normalizedQuery = query.toLowerCase();
  const filteredBooks = dataBooks.filter((book) =>
    book.title.toLowerCase().includes(normalizedQuery),
  );

  for (const book of filteredBooks) {
    const bookElement = makeBookElement(book);
    if (book.isComplete) {
      completeBookList.appendChild(bookElement);
    } else {
      incompleteBookList.appendChild(bookElement);
    }
  }
}

function makeBookElement(bookObject) {
  const titleElement = document.createElement('h3');
  titleElement.dataset.testid = 'bookItemTitle';
  titleElement.innerText = bookObject.title;

  const authorElement = document.createElement('p');
  authorElement.dataset.testid = 'bookItemAuthor';
  authorElement.innerText = `Penulis: ${bookObject.author}`;

  const yearElement = document.createElement('p');
  yearElement.dataset.testid = 'bookItemYear';
  yearElement.innerText = `Tahun: ${bookObject.year}`;

  const actionContainer = document.createElement('div');

  const isCompleteButton = document.createElement('button');
  isCompleteButton.dataset.testid = 'bookItemIsCompleteButton';
  isCompleteButton.innerText = bookObject.isComplete
    ? 'Belum selesai dibaca'
    : 'Selesai dibaca';

  const deleteButton = document.createElement('button');
  deleteButton.dataset.testid = 'bookItemDeleteButton';
  deleteButton.innerText = 'Hapus Buku';

  actionContainer.append(isCompleteButton, deleteButton);

  const container = document.createElement('div');
  container.dataset.bookid = bookObject.id;
  container.dataset.testid = 'bookItem';
  container.append(titleElement, authorElement, yearElement, actionContainer);

  return container;
}

function findBookIndex(bookId) {
  for (let index = 0; index < dataBooks.length; index += 1) {
    if (dataBooks[index].id === bookId) {
      return index;
    }
  }

  return -1;
}

function findBookById(bookId) {
  for (const bookItem of dataBooks) {
    if (bookItem.id === bookId) {
      return bookItem;
    }
  }

  return null;
}

function removeBook(bookId) {
  const bookTargetIndex = findBookIndex(bookId);
  if (bookTargetIndex === -1) {
    return;
  }

  dataBooks.splice(bookTargetIndex, 1);
  saveData();
  document.dispatchEvent(new CustomEvent(RENDER_EVENT));
}

function handleActionButton(event) {
  const actionButton = event.target.closest('button[data-testid]');
  if (!actionButton) {
    return;
  }

  const bookItem = actionButton.closest('[data-testid="bookItem"]');
  if (!bookItem) {
    return;
  }

  const bookId = Number(bookItem.dataset.bookid);
  const action = actionButton.dataset.testid;

  if (action === 'bookItemIsCompleteButton') {
    toggleBookStatus(bookId);
    return;
  }

  if (action === 'bookItemDeleteButton') {
    removeBook(bookId);
    return;
  }
}

function toggleBookStatus(bookId) {
  const bookTarget = findBookById(bookId);
  if (!bookTarget) {
    return;
  }

  bookTarget.isComplete = !bookTarget.isComplete;
  saveData();
  document.dispatchEvent(new CustomEvent(RENDER_EVENT));
}
