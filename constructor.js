
const myLibrary = [];



// Définition du constructeur
function Book(title, author, pages, hasRead) {
  this.title = title;
  this.author = author;
  this.pages = pages;
  this.id = crypto.randomUUID();;
  this.hasRead = hasRead;

  // Méthode pour retourner les infos du livre
  this.info = function () {
    let readStatus = this.hasRead ? "already read" : "not read yet";
    return `${this.title} by ${this.author}, ${this.pages} pages, ${this.id}, ${readStatus}`;
  };
}

function addBookToLibrary(title, author, pages, isRead) {
  const newBook = new Book(title, author, pages, isRead);
  myLibrary.push(newBook);
  return newBook;
}


addBookToLibrary("The Hobbit", "J.R.R. Tolkien", 295, false);
addBookToLibrary("1984", "George Orwell", 328, true);
addBookToLibrary("Le Petit Prince", "Antoine de Saint-Exupéry", 96, false);
addBookToLibrary("Harry Potter and the Sorcerer's Stone", "J.K. Rowling", 309, true);
addBookToLibrary("To Kill a Mockingbird", "Harper Lee", 281, false);
addBookToLibrary("Pride and Prejudice", "Jane Austen", 279, true);
addBookToLibrary("The Great Gatsby", "F. Scott Fitzgerald", 180, false);
addBookToLibrary("Moby Dick", "Herman Melville", 635, false);
addBookToLibrary("War and Peace", "Leo Tolstoy", 1225, true);
addBookToLibrary("The Catcher in the Rye", "J.D. Salinger", 214, false);
addBookToLibrary("The Lord of the Rings: The Fellowship of the Ring", "J.R.R. Tolkien", 423, true);


console.log(myLibrary);


// Table creation
const TrgtHeaders = ["title", "author", "pages", "hasRead"];
const targetDiv = document.getElementById("library-table");
renderTable()

function renderTable() {
  // vider le conteneur avant de recréer
  targetDiv.innerHTML = "";
  makeTable(TrgtHeaders, myLibrary, targetDiv);
}

function makeTable(headers, data, target) {
  const newTable = document.createElement("table");
  newTable.border = "1"; // juste pour voir les bordures

  // Création de l'en-tête
  const thead = document.createElement("thead");
  const headerRow = document.createElement("tr");
  for (const header of headers) {
    const th = document.createElement("th");
    th.textContent = header;
    headerRow.appendChild(th);
  }
  // Colonne "Actions"
  const thActions = document.createElement("th");
  thActions.textContent = "Actions";
  headerRow.appendChild(thActions);

  thead.appendChild(headerRow);
  newTable.appendChild(thead);

  // Création des lignes
  let bookscale = 0;
  for (const book of data) {
    const newRow = document.createElement("tr");
    bookscale += 1;

    // colonnes de données
    for (const header of headers) {
      const td = document.createElement("td");
      td.textContent = book[header];
      newRow.appendChild(td);
    }

    // Colonne "Actions"
    const tdActions = document.createElement("td");

    // Bouton pour changer le statut "hasRead"
    const statusBtn = document.createElement("button");
    statusBtn.textContent = "Read status";
    statusBtn.classList.add("statusbutton");
    statusBtn.addEventListener("click", () => {
      book.hasRead = !book.hasRead; // toggle
      renderTable();
    });
    tdActions.appendChild(statusBtn);

    // Bouton pour effacer la ligne
    const eraseBtn = document.createElement("button");
    eraseBtn.textContent = "Erase";
    eraseBtn.classList.add("erasebutton");
    eraseBtn.addEventListener("click", () => {
      const index = myLibrary.findIndex(b => b.id === book.id);
      if (index !== -1) {
        myLibrary.splice(index, 1);
      }
      renderTable();
    });
    tdActions.appendChild(eraseBtn);

    newRow.appendChild(tdActions);
    newTable.appendChild(newRow);
  }

  // ligne totale
  const totalRow = document.createElement("tr");
  const tdTotal = document.createElement("td");
  tdTotal.colSpan = headers.length + 1; // +1 pour la colonne Actions
  tdTotal.textContent = "Total of books : " + bookscale;
  totalRow.appendChild(tdTotal);
  newTable.appendChild(totalRow);

  // injection
  return target.appendChild(newTable);
}

// Button creation

const btn = document.querySelector("#btnnew")

btn.addEventListener( "click", () => {
  newbookform();
});

// Form gestion

function newbookform() {
  const formContainer = document.getElementById("form-container");

  formContainer.innerHTML = `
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
        <input type="number" name="pages" id="pages" required />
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

  // Ajout d'un écouteur pour récupérer les données du formulaire
  const form = document.getElementById("bookForm");

  form.addEventListener("submit", (e) => {
    e.preventDefault(); // éviter le rechargement de la page

    const formData = new FormData(form);
    const title = formData.get("title");
    const author = formData.get("author");
    const pages = parseInt(formData.get("pages"), 10);
    const hasRead = formData.get("hasRead") !== null;

    const newBook = addBookToLibrary(title, author, pages, hasRead);
    console.log("Nouveau livre :", newBook);
    renderTable();
  });
}


