// app.js

// ---------------------------------------------
// 1. Fill the form with the selected user's data
// ---------------------------------------------
function populateForm(data) {
  const { user, id } = data;
  document.querySelector('#userID').value = id;
  document.querySelector('#firstname').value = user.firstname;
  document.querySelector('#lastname').value = user.lastname;
  document.querySelector('#address').value = user.address;
  document.querySelector('#city').value = user.city;
  document.querySelector('#email').value = user.email;
}

// ---------------------------------------------
// 2. Show stock details (when we click "View")
// ---------------------------------------------
function viewStock(symbol, stocks) {
  const stockArea = document.querySelector('.stock-form');
  if (!stockArea) return;

  const stock = stocks.find((s) => s.symbol == symbol);
  if (!stock) return;

  document.querySelector('#stockName').textContent = stock.name || '';
  document.querySelector('#stockSector').textContent = stock.sector || '';
  // your lab example used subIndustry
  document.querySelector('#stockIndustry').textContent = stock.subIndustry || stock.industry || '';
  document.querySelector('#stockAddress').textContent = stock.address || '';

  // logo file pattern from the lab
  const logoEl = document.querySelector('#logo');
  if (logoEl) {
    logoEl.src = `logos/${symbol}.svg`;
  }
}

// ---------------------------------------------
// 3. Render portfolio for the selected user
//    (symbols + #shares + View button)
// ---------------------------------------------
function renderPortfolio(user, stocks) {
  const { portfolio } = user;
  const portfolioDetails = document.querySelector('.portfolio-list');

  // clear previous render
  portfolioDetails.innerHTML = '';

  // rebuild headers (your HTML had them)
  const h1 = document.createElement('h3');
  h1.textContent = 'Symbol';
  const h2 = document.createElement('h3');
  h2.textContent = '# Shares';
  const h3 = document.createElement('h3');
  h3.textContent = 'Actions';

  portfolioDetails.appendChild(h1);
  portfolioDetails.appendChild(h2);
  portfolioDetails.appendChild(h3);

  // render each holding
  portfolio.forEach(({ symbol, owned }) => {
    const symbolEl = document.createElement('p');
    const sharesEl = document.createElement('p');
    const actionEl = document.createElement('button');

    symbolEl.innerText = symbol;
    sharesEl.innerText = owned;
    actionEl.innerText = 'View';
    actionEl.setAttribute('id', symbol);

    portfolioDetails.appendChild(symbolEl);
    portfolioDetails.appendChild(sharesEl);
    portfolioDetails.appendChild(actionEl);
  });

  // event delegation for "View" buttons — register only once
  if (!portfolioDetails.dataset.hasListener) {
    portfolioDetails.addEventListener('click', (event) => {
      if (event.target.tagName === 'BUTTON') {
        const symbol = event.target.id;
        viewStock(symbol, stocks);
      }
    });
    portfolioDetails.dataset.hasListener = 'true';
  }
}

// ---------------------------------------------
// 4. When a user in the list is clicked
// ---------------------------------------------
function handleUserListClick(event, users, stocks) {
  const userId = event.target.id;
  if (!userId) return;

  // li id is string, user.id is number → ==
  const user = users.find((u) => u.id == userId);
  if (!user) return;

  // 1) fill form
  populateForm(user);
  // 2) show that user's portfolio
  renderPortfolio(user, stocks);
}

// ---------------------------------------------
// 5. Build the user list on the left
// ---------------------------------------------
function generateUserList(users, stocks) {
  const userList = document.querySelector('.user-list');

  // clear previous (important after delete / save)
  userList.innerHTML = '';

  users.forEach(({ user, id }) => {
    const li = document.createElement('li');
    li.innerText = `${user.lastname}, ${user.firstname}`;
    li.setAttribute('id', id);
    userList.appendChild(li);
  });

  // event delegation for the user list — avoid stacking
  if (!userList.dataset.hasListener) {
    userList.addEventListener('click', (event) =>
      handleUserListClick(event, users, stocks)
    );
    userList.dataset.hasListener = 'true';
  }
}

// ---------------------------------------------
// 6. MAIN — run after page loads
// ---------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  // parse the data from the loaded JS files
  const stocksData = JSON.parse(stockContent);
  const userData = JSON.parse(userContent);

  // 1) show users on the left
  generateUserList(userData, stocksData);

  // get form buttons
  const deleteButton = document.querySelector('#btnDelete');
  const saveButton = document.querySelector('#btnSave');

  // -------------------------
  // DELETE USER
  // -------------------------
  deleteButton.addEventListener('click', (event) => {
    event.preventDefault();

    const userId = document.querySelector('#userID').value;
    if (!userId) return;

    // find user in array
    const index = userData.findIndex((u) => u.id == userId);
    if (index === -1) return;

    // remove from array
    userData.splice(index, 1);

    // re-render user list
    generateUserList(userData, stocksData);

    // clear form
    document.querySelector('.userEntry').reset();

    // clear portfolio area
    const portfolioDetails = document.querySelector('.portfolio-list');
    if (portfolioDetails) {
      portfolioDetails.innerHTML = `
        <h3>Symbol</h3>
        <h3># Shares</h3>
        <h3>Actions</h3>
      `;
    }

    // clear stock details
    document.querySelector('#stockName').textContent = '';
    document.querySelector('#stockSector').textContent = '';
    document.querySelector('#stockIndustry').textContent = '';
    document.querySelector('#stockAddress').textContent = '';
    const logoEl = document.querySelector('#logo');
    if (logoEl) logoEl.removeAttribute('src');
  });

  // -------------------------
  // SAVE / UPDATE USER
  // -------------------------
  saveButton.addEventListener('click', (event) => {
    event.preventDefault();

    const id = document.querySelector('#userID').value;
    if (!id) return;

    for (let i = 0; i < userData.length; i++) {
      if (userData[i].id == id) {
        // update from form
        userData[i].user.firstname = document.querySelector('#firstname').value;
        userData[i].user.lastname = document.querySelector('#lastname').value;
        userData[i].user.address = document.querySelector('#address').value;
        userData[i].user.city = document.querySelector('#city').value;
        userData[i].user.email = document.querySelector('#email').value;

        // re-render list to show updated name
        generateUserList(userData, stocksData);

        // re-render this user's portfolio (still same, but keeps UI in sync)
        renderPortfolio(userData[i], stocksData);
        break;
      }
    }
  });
});
