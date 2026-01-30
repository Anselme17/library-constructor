
const myLibrary = [];


/* ---------- Book factory (non-singleton) ---------- */

class Book {
  // Définition du constructeur
  constructor(title, author, pages, hasRead = false) {
    this.title = title;
    this.author = author;
    this.pages = pages;
    this.id = crypto.randomUUID();;
    this.hasRead = hasRead;
  }

  // Méthode pour retourner les infos du livre
  info() {
    return `${this.title} by ${this.author}, ${this.pages} pages, ${this.id}, ${readStatus}`;
  };

  toggleRead() {
    this.hasRead = !this.hasRead
  }
}

/* ---------- Library class ---------- */

class Library {
  constructor(initialBooks = []) {
    // on conserve des instances Book
    this.books = initialBooks.slice();
  }

  addBook(bookOrData) {
    const book = bookOrData instanceof Book // Vérifie si il fait partie de l'instance Book
      ? bookOrData // si Oui, valeur ne change pas
      : new Book(bookOrData.title, bookOrData.author, bookOrData.pages, bookOrData.hasRead); // si Non, créé un new book avec le contructeur 
    this.books.push(book);
    return book;
  }

  removeById(id) {
    const idx = this.books.findIndex(b => b.id === id)
    if (idx !== -1) this.books.splice(idx,1)
  }

  findById(id) {
    return this.books.find(b => b.id === id);
  }

  toggleReadById(id) {
    const b = this.findById(id);
    if (b) b.toggleRead();
    return b;
  }

  getAll() {
    return this.books.slice();
  }

  count() {
    return this.books.length;
  }
}


/* ---------- Tableview class ---------- */

class TableView {

  constructor(headers, target, callbacks = {}) {
    this.headers = headers;
    this.target = target;
    this.onToggleRead = callbacks.onToggleRead || function () {};
    this.onRemove = callbacks.onRemove || function () {};
  }

  clear() {
    this.target.innerHTML = "";
  }

render(data) {
    this.clear();

    const table = document.createElement("table");
    table.border = "1";

    // thead
    const thead = document.createElement("thead");
    const headerRow = document.createElement("tr");
    for (const h of this.headers) {
      const th = document.createElement("th");
      th.textContent = h;
      headerRow.appendChild(th);
    }
    const thActions = document.createElement("th");
    thActions.textContent = "Actions";
    headerRow.appendChild(thActions);
    thead.appendChild(headerRow);
    table.appendChild(thead);

    // tbody — utilise event listeners par bouton (dataset id)
    const tbody = document.createElement("tbody");
    let count = 0;
    for (const book of data) {
      count++;
      const tr = document.createElement("tr");
      for (const key of this.headers) {
        const td = document.createElement("td");
        // présenter le booléen de façon lisible
        td.textContent = key === "hasRead" ? (book.hasRead ? "Yes" : "No") : book[key];
        tr.appendChild(td);
      }

      // Actions
      const tdActions = document.createElement("td");

      const toggleBtn = document.createElement("button");
      toggleBtn.textContent = "Toggle read";
      toggleBtn.classList.add("statusbutton");
      toggleBtn.dataset.id = book.id;
      toggleBtn.addEventListener("click", (e) => {
        const id = e.currentTarget.dataset.id;
        this.onToggleRead(id);
      });
      tdActions.appendChild(toggleBtn);

      const eraseBtn = document.createElement("button");
      eraseBtn.textContent = "Erase";
      eraseBtn.classList.add("erasebutton");
      eraseBtn.dataset.id = book.id;
      eraseBtn.addEventListener("click", (e) => {
        const id = e.currentTarget.dataset.id;
        this.onRemove(id);
      });
      tdActions.appendChild(eraseBtn);

      tr.appendChild(tdActions);
      tbody.appendChild(tr);
    }

    // total row
    const totalRow = document.createElement("tr");
    const tdTotal = document.createElement("td");
    tdTotal.colSpan = this.headers.length + 1;
    tdTotal.textContent = `Total of books : ${count}`;
    totalRow.appendChild(tdTotal);
    tbody.appendChild(totalRow);

    table.appendChild(tbody);
    this.target.appendChild(table);
  }
}


// ==== Form class ====
class FormView {
  /**
   * container: DOM element to inject form
   * callbacks: { onSubmit({title, author, pages, hasRead}) }
   */
  constructor(container, callbacks = {}) {
    this.container = container;
    this.onSubmit = callbacks.onSubmit || function () {};
  }

  show() {
    this.container.innerHTML = `
      <form id="bookForm">
        <div>
          <label for="title">Title of the book : </label>
          <input type="text" name="title" id="title" required />
        </div>
        <div>
          <label for="author">Name of the author : </label>
          <input type="text" name="author" id="author" required />
        </div>
        <div>
          <label for="pages">Number of pages : </label>
          <input type="number" name="pages" id="pages" max="5000" required />
        </div>
        <div>
          <label>
            Already read?
            <input type="checkbox" name="hasRead" id="hasRead" />
          </label>
        </div>
        <button type="submit">Add Book</button>
      </form>
    `;

    const valpages = this.container.querySelector("#pages");

    valpages.addEventListener("input", () => {
      valpages.setCustomValidity("");

      if (valpages.validity.rangeOverflow) {
        valpages.setCustomValidity("Le nombre de pages ne peut pas dépasser 5000");
      }
    });



    const form = this.container.querySelector("#bookForm");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const title = fd.get("title").trim();
      const author = fd.get("author").trim();
      const pages = parseInt(fd.get("pages"), 10) || 0;
      const hasRead = fd.get("hasRead") !== null;
      this.onSubmit({ title, author, pages, hasRead });
      // Optionnel : reset form
      form.reset();
    });
  }

  clear() {
    this.container.innerHTML = "";
  }
}

// ==== App.js (or inline) ====
class App {
  constructor(opts = {}) {
    this.library = new Library();
    this.headers = opts.headers || ["title", "author", "pages", "hasRead"];

    this.tableTarget = document.getElementById(opts.tableTargetId || "library-table");
    this.formContainer = document.getElementById(opts.formContainerId || "form-container");
    this.btnNew = document.querySelector(opts.btnNewSelector || "#btnnew");

    this.tableView = new TableView(this.headers, this.tableTarget, {
      onToggleRead: (id) => {
        this.library.toggleReadById(id);
        this.renderTable();
      },
      onRemove: (id) => {
        this.library.removeById(id);
        this.renderTable();
      }
    });

    this.formView = new FormView(this.formContainer, {
      onSubmit: (data) => {
        this.library.addBook(data);
        this.renderTable();
      }
    });
  }

  seedSampleBooks() {
    const samples = [
      ["The Hobbit", "J.R.R. Tolkien", 295, false],
      ["1984", "George Orwell", 328, true],
      ["Le Petit Prince", "Antoine de Saint-Exupéry", 96, false],
      ["Harry Potter and the Sorcerer's Stone", "J.K. Rowling", 309, true],
      ["To Kill a Mockingbird", "Harper Lee", 281, false],
      ["Pride and Prejudice", "Jane Austen", 279, true],
      ["The Great Gatsby", "F. Scott Fitzgerald", 180, false],
      ["Moby Dick", "Herman Melville", 635, false],
      ["War and Peace", "Leo Tolstoy", 1225, true],
      ["The Catcher in the Rye", "J.D. Salinger", 214, false],
      ["The Lord of the Rings: The Fellowship of the Ring", "J.R.R. Tolkien", 423, true]
    ];
    for (const [t, a, p, r] of samples) this.library.addBook({ title: t, author: a, pages: p, hasRead: r });
  }

  init({ seed = true } = {}) {
    if (seed) this.seedSampleBooks();
    this.renderTable();

    // bouton d'ouverture du formulaire
    if (this.btnNew) {
      this.btnNew.addEventListener("click", () => {
        this.formView.show();
      });
    }
  }

  renderTable() {
    this.tableView.render(this.library.getAll());
  }
}

// ==== bootstrap ====
document.addEventListener("DOMContentLoaded", () => {
  const app = new App({
    tableTargetId: "library-table",
    formContainerId: "form-container",
    btnNewSelector: "#btnnew"
  });
  app.init({ seed: true });
});

