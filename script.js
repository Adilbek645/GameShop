class User {
    constructor(name, nickname, email, password, avatar = 'default-avatar.jpg') {
      this.name = name;
      this.nickname = nickname;
      this.email = email;
      this.password = password;
      this.avatar = avatar;
      this.balance = 0;
    }
  }
  
  class Game {
    constructor(image, title, genre, price, description, rating = 0, reviews = []) {
      this.image = image;
      this.title = title;
      this.genre = genre;
      this.price = price;
      this.description = description;
      this.rating = rating;
      this.reviews = reviews;
    }
  }
  
  class Cart {
    constructor() {
      this.items = this.loadItems();
      this.totalPrice = this.calculateTotal();
    }
  
    loadItems() {
      const saved = localStorage.getItem('cart');
      return saved ? JSON.parse(saved) : [];
    }
  
    saveItems() {
      localStorage.setItem('cart', JSON.stringify(this.items));
    }
  
    add(game) {
      if (this.items.some(item => item.title === game.title)) {
        return false;
      }
      this.items.push(game);
      this.updateTotal();
      this.saveItems();
      return true;
    }
  
    remove(title) {
      this.items = this.items.filter(g => g.title !== title);
      this.updateTotal();
      this.saveItems();
    }
  
    updateTotal() {
      this.totalPrice = this.calculateTotal();
      this.saveItems();
    }
  
    calculateTotal() {
      return this.items.reduce((sum, game) => sum + game.price, 0);
    }
  
    clear() {
      this.items = [];
      this.totalPrice = 0;
      localStorage.removeItem('cart');
    }
  }
  
  class Order {
    constructor(user, paymentMethod, dateTime, number, items, total) {
      this.user = user;
      this.paymentMethod = paymentMethod;
      this.dateTime = dateTime;
      this.number = number;
      this.items = items;
      this.total = total;
      this.status = 'Processing';
    }
  }
  
  class Review {
    constructor(user, game, text, rating, date) {
      this.user = user;
      this.game = game;
      this.text = text;
      this.rating = rating;
      this.date = date || new Date().toISOString();
    }
  }
  
  class Library {
  constructor() {
    this.entries = this.load('library') || [];
  }

  addGame(game, order, user) {
    const normalizedEmail = user.email?.trim().toLowerCase();
    const alreadyExists = this.entries.some(entry => {
      const entryEmail = entry.user?.email?.trim().toLowerCase();
      return entryEmail === normalizedEmail && entry.game.title === game.title;
    });

    if (alreadyExists) return;

    const userEntry = {
      email: user.email,
      nickname: user.nickname
    };

    this.entries.push({
      game,
      order,
      user: userEntry,
      date: new Date().toISOString()
    });

    this.save('library', this.entries);
  }

  getAll(user) {
    if (!user) return [];

    const normalizedEmail = user.email?.trim().toLowerCase();
    return this.entries.filter(entry => {
      const entryEmail = entry.user?.email?.trim().toLowerCase();
      return entryEmail === normalizedEmail;
    });
  }

  save(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
  }

  load(key) {
    return JSON.parse(localStorage.getItem(key));
  }
}


  
  class App {
    constructor() {
      this.users = this.load('users') || [];
      this.games = this.load('games') || this.seedGames();
      this.cart = new Cart();
      this.library = new Library();
      this.currentUser = this.load('currentUser');
      this.orders = this.load('orders') || [];
      this.reviews = this.load('reviews') || [];
      
      this.save('games', this.games);
  
      this.initPage();
    }
  
    initPage() {
      const path = window.location.pathname;
      
      if (path.includes('index.html') || path.endsWith('/')) {
        this.showHomePage();
      } else if (path.includes('catalog.html')) {
        this.showCatalogPage();
      } else if (path.includes('game.html')) {
        this.showGameDetails();
      } else if (path.includes('cart.html')) {
        this.showCartPage();
      } else if (path.includes('library.html')) {
        this.showLibraryPage();
      } else if (path.includes('profile.html')) {
        this.showProfilePage();
      } else if (path.includes('orders.html')) {
        this.showOrdersPage();
      }
  
      this.updateNavbar();
      this.bindCommonUI();
    }
  
    bindCommonUI() {
      document.querySelectorAll('.logout-btn').forEach(btn => {
        btn.addEventListener('click', () => this.logout());
      });
  
      document.querySelectorAll('.profile-btn').forEach(btn => {
        btn.addEventListener('click', () => this.showProfileModal());
      });
  
      document.querySelectorAll('.cart-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          window.location.href = 'cart.html';
        });
      });
    }
  
    seedGames() {
      return [
        new Game(
          'library.jpg', 
          'Library of Ruina', 
          'Role-playing, deck-building, visual novel', 
          29.99, 
          'Indie deck-building turn-based role-playing game developed by Project Moon',
          5,
          [
            {
              user: 'Admin',
              text: 'Amazing game with deep story!',
              rating: 5,
              date: '2023-01-15'
            }
          ]
        ),
        new Game(
          'limbus.png', 
          'Limbus Company', 
          'Management simulation, turn-based role-playing', 
          0, 
          'Indie gacha strategy video game with unique characters',
          5,
          []
        ),
        new Game(
          'corp.jpg', 
          'Lobotomy Corporation', 
          'Management simulation', 
          24.99, 
          'Indie horror rogue-lite strategy management simulation video game',
          5,
          []
        )
      ];
    }
  
    save(key, data) {
      localStorage.setItem(key, JSON.stringify(data));
    }
  
    load(key) {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : null;
    }
  
    updateNavbar() {
      const authElements = document.querySelectorAll('.auth-only');
      const unauthElements = document.querySelectorAll('.unauth-only');
      const userElements = document.querySelectorAll('.user-name');
  
      if (this.currentUser) {
        authElements.forEach(el => el.style.display = 'block');
        unauthElements.forEach(el => el.style.display = 'none');
        userElements.forEach(el => el.textContent = this.currentUser.nickname);
      } else {
        authElements.forEach(el => el.style.display = 'none');
        unauthElements.forEach(el => el.style.display = 'block');
      }
    }
  
    register() {
      const name = document.getElementById('name').value;
      const nickname = document.getElementById('nickname').value;
      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;
      const confirm = document.getElementById('confirm').value;
  
      if (password !== confirm) {
        this.showError('Пароли не совпадают!');
        return false;
      }
  
      if (this.users.some(u => u.email === email)) {
        this.showError('Пользователь с таким email уже существует!');
        return false;
      }
  
      const user = new User(name, nickname, email, password);
      this.users.push(user);
      this.save('users', this.users);
  
      this.currentUser = user;
      this.save('currentUser', this.currentUser);
  
      this.showSuccess('Регистрация прошла успешно!');
      this.updateNavbar();
      return true;
    }
  
    login() {
      const email = document.getElementById('loginEmail')?.value.trim();
      const password = document.getElementById('loginPassword')?.value;
    
      const user = this.users.find(u => u.email === email && u.password === password);
    
      if (user) {
        this.currentUser = user;
        this.save('currentUser', this.currentUser);
        this.showSuccess('Добро пожаловать!');
        this.updateNavbar();
    
        setTimeout(() => {
          window.location.href = 'catalog.html';
        }, 1000);
    
        return true;
      } else {
        this.showError('Неверные данные.');
        return false;
      }
    }
  
    logout() {
  this.currentUser = null;
  localStorage.removeItem('currentUser');
  this.updateNavbar?.();
  this.showSuccess?.('Вы вышли из аккаунта');
  setTimeout(() => {
    window.location.href = 'index.html';
  }, 1000);
}
  
    showHomePage() {
      this.bindAuthForms();
    
      const featuredGames = document.getElementById('featuredGames');
      if (!featuredGames) return;
    
      featuredGames.innerHTML = '';
      
      this.games.forEach(game => {
        const card = document.createElement('div');
        card.className = 'featured-game';
        const img = document.createElement('img');
        img.src = game.image;
        img.alt = game.title;
        const title = document.createElement('h3');
        title.textContent = game.title;
    
        const genre = document.createElement('p');
        genre.textContent = game.genre;
    
        const link = document.createElement('a');
        link.href = `game.html?title=${encodeURIComponent(game.title)}`;
        link.className = 'btn';
        link.textContent = 'Подробнее';
    
        card.append(img, title, genre, link);
        featuredGames.appendChild(card);
      });
    }
    
  
    showCatalogPage() {
      const searchInput = document.getElementById('searchInput');
      const genreFilter = document.getElementById('genreFilter');
      const gameList = document.getElementById('gameList');
    
      const allGenres = [...new Set(this.games.flatMap(game => game.genre.split(', ')))];
      allGenres.forEach(genre => {
        const option = document.createElement('option');
        option.value = genre;
        option.textContent = genre;
        genreFilter.appendChild(option);
      });
    
      const filterGames = () => {
        const searchTerm = searchInput.value.toLowerCase();
        const selectedGenre = genreFilter.value;
    
        return this.games.filter(game => {
          const matchesSearch =
            game.title.toLowerCase().includes(searchTerm) ||
            game.description.toLowerCase().includes(searchTerm);
          const matchesGenre = selectedGenre ? game.genre.includes(selectedGenre) : true;
          return matchesSearch && matchesGenre;
        });
      };
    
      const renderGames = (games) => {
        gameList.innerHTML = '';
    
        games.forEach(game => {
          const card = document.createElement('div');
          card.className = 'game-card';
    
          const img = document.createElement('img');
          img.src = game.image;
          img.alt = game.title;
    
          const info = document.createElement('div');
          info.className = 'game-info';
    
          const title = document.createElement('h3');
          title.textContent = game.title;
    
          const genre = document.createElement('p');
          genre.className = 'genre';
          genre.textContent = game.genre;
    
          const price = document.createElement('p');
          price.className = 'price';
          price.textContent = `$${game.price.toFixed(2)}`;
    
          const rating = document.createElement('div');
          rating.className = 'rating';
          rating.textContent = `Рейтинг: ${game.rating}/5`;
    
          const actions = document.createElement('div');
          actions.className = 'game-actions';
    
          const detailsLink = document.createElement('a');
          detailsLink.href = `game.html?title=${encodeURIComponent(game.title)}`;
          detailsLink.className = 'btn';
          detailsLink.textContent = 'Подробнее';
    
          const addBtn = document.createElement('button');
          addBtn.className = 'btn add-to-cart';
          addBtn.dataset.title = game.title;
          addBtn.textContent = 'В корзину';
    
          addBtn.addEventListener('click', (e) => {
            this.addToCart(game.title);
          });
    
          actions.append(detailsLink, addBtn);
          info.append(title, genre, price, rating, actions);
          card.append(img, info);
          gameList.appendChild(card);
        });
      };
    
      renderGames(this.games);
    
      searchInput.addEventListener('input', () => {
        renderGames(filterGames());
      });
    
      genreFilter.addEventListener('change', () => {
        renderGames(filterGames());
      });
    }
    
  
    showGameDetails() {
      const params = new URLSearchParams(window.location.search);
      const title = params.get('title');
      const game = this.findGame(title);
    
      if (!game) {
        window.location.href = 'catalog.html';
        return;
      }
    
      const gameDetails = document.getElementById('gameDetails');
      gameDetails.innerHTML = '';
    
      const header = document.createElement('div');
      header.className = 'game-header';
    
      const image = document.createElement('img');
      image.src = game.image;
      image.alt = game.title;
      image.className = 'game-image';
    
      const info = document.createElement('div');
      info.className = 'game-main-info';
    
      const h1 = document.createElement('h1');
      h1.textContent = game.title;
    
      const genre = document.createElement('p');
      genre.className = 'genre';
      genre.textContent = `Жанр: ${game.genre}`;
    
      const price = document.createElement('p');
      price.className = 'price';
      price.textContent = `Цена: $${game.price.toFixed(2)}`;
    
      const rating = document.createElement('div');
      rating.className = 'rating';
      rating.textContent = `Рейтинг: ${game.rating}/5 (${game.reviews.length} отзывов)`;
    
      const buyBtn = document.createElement('button');
      buyBtn.className = 'btn add-to-cart';
      buyBtn.dataset.title = game.title;
      buyBtn.textContent = game.price > 0 ? `Купить за $${game.price.toFixed(2)}` : 'Добавить в библиотеку';
    
      info.append(h1, genre, price, rating, buyBtn);
      header.append(image, info);
      gameDetails.appendChild(header);

      const descSection = document.createElement('div');
      descSection.className = 'game-description';
    
      const descTitle = document.createElement('h2');
      descTitle.textContent = 'Описание';
    
      const descPara = document.createElement('p');
      descPara.textContent = game.description;
    
      descSection.append(descTitle, descPara);
      gameDetails.appendChild(descSection);

      const reviewSection = document.createElement('div');
      reviewSection.className = 'game-reviews';
    
      const reviewTitle = document.createElement('h2');
      reviewTitle.textContent = 'Отзывы';
    
      reviewSection.appendChild(reviewTitle);
      reviewSection.appendChild(this.renderReviews(game.reviews));

      if (this.currentUser) {
        const addReview = document.createElement('div');
        addReview.className = 'add-review';
    
        const h3 = document.createElement('h3');
        h3.textContent = 'Оставить отзыв';
    
        const textarea = document.createElement('textarea');
        textarea.id = 'reviewText';
        textarea.placeholder = 'Ваш отзыв';
    
        const ratingSelectWrap = document.createElement('div');
        ratingSelectWrap.className = 'rating-select';
    
        const ratingLabel = document.createElement('label');
        ratingLabel.textContent = 'Оценка:';
    
        const select = document.createElement('select');
        select.id = 'reviewRating';
        for (let i = 5; i >= 1; i--) {
          const opt = document.createElement('option');
          opt.value = i;
          opt.textContent = i;
          select.appendChild(opt);
        }
    
        ratingSelectWrap.append(ratingLabel, select);
    
        const submitBtn = document.createElement('button');
        submitBtn.className = 'btn';
        submitBtn.id = 'submitReview';
        submitBtn.textContent = 'Отправить';
    
        addReview.append(h3, textarea, ratingSelectWrap, submitBtn);
        reviewSection.appendChild(addReview);
    
        submitBtn.addEventListener('click', () => {
          const text = textarea.value.trim();
          const rating = parseInt(select.value);
    
          if (text.length < 10) {
            this.showError('Отзыв должен содержать минимум 10 символов');
            return;
          }
    
          const review = new Review(
            this.currentUser.nickname,
            game.title,
            text,
            rating
          );
    
          game.reviews.push(review);
          this.updateGameRating(game);
          this.save('games', this.games);
          this.showGameDetails();
          this.showSuccess('Отзыв добавлен!');
        });
      } else {
        const loginMsg = document.createElement('p');
        loginMsg.textContent = 'Войдите, чтобы оставить отзыв';
        reviewSection.appendChild(loginMsg);
      }
    
      gameDetails.appendChild(reviewSection);

      buyBtn.addEventListener('click', () => {
        this.addToCart(game.title);
      });
    }
    
  
    renderReviews(reviews) {
        const reviewsContainer = document.createElement('div');
      
        if (!reviews.length) {
          const noReviewsMsg = document.createElement('p');
          noReviewsMsg.textContent = 'Пока нет отзывов. Будьте первым!';
          reviewsContainer.appendChild(noReviewsMsg);
          return reviewsContainer;
        }
      
        reviews.forEach(review => {
          const reviewElement = document.createElement('div');
          reviewElement.className = 'review';

          const reviewHeader = document.createElement('div');
          reviewHeader.className = 'review-header';

          const authorSpan = document.createElement('span');
          authorSpan.className = 'review-author';
          authorSpan.textContent = review.user;

          const ratingSpan = document.createElement('span');
          ratingSpan.className = 'review-rating';
          ratingSpan.textContent = `Оценка: ${review.rating}/5`;

          const dateSpan = document.createElement('span');
          dateSpan.className = 'review-date';
          dateSpan.textContent = new Date(review.date).toLocaleDateString();

          reviewHeader.append(authorSpan, ratingSpan, dateSpan);
      
          const reviewText = document.createElement('div');
          reviewText.className = 'review-text';
      
          const textPara = document.createElement('p');
          textPara.textContent = review.text;
      
          reviewText.appendChild(textPara);
      
          reviewElement.append(reviewHeader, reviewText);
          reviewsContainer.appendChild(reviewElement);
        });
      
        return reviewsContainer;
      }
  
    updateGameRating(game) {
      if (game.reviews.length === 0) {
        game.rating = 0;
        return;
      }
      
      const sum = game.reviews.reduce((total, review) => total + review.rating, 0);
      game.rating = parseFloat((sum / game.reviews.length).toFixed(1));
    }
  
    showCartPage() {
        const cartList = document.getElementById('cartList');
        const checkoutForm = document.getElementById('checkoutForm');
        const emptyCartMsg = document.getElementById('emptyCartMsg');
        const cartTotal = document.getElementById('cartTotal');
        const loginPrompt = document.getElementById('loginPrompt');
      
        const renderCart = () => {
          while (cartList.firstChild) {
            cartList.removeChild(cartList.firstChild);
          }
      
          if (this.cart.items.length === 0) {
            cartList.style.display = 'none';
            if (checkoutForm) checkoutForm.style.display = 'none';
            if (emptyCartMsg) emptyCartMsg.style.display = 'block';
            if (cartTotal) cartTotal.textContent = '$0.00';
            return;
          }
      
          cartList.style.display = 'block';
          if (emptyCartMsg) emptyCartMsg.style.display = 'none';
          
          if (this.currentUser) {
            if (checkoutForm) checkoutForm.style.display = 'block';
            if (loginPrompt) loginPrompt.style.display = 'none';
          } else {
            if (checkoutForm) checkoutForm.style.display = 'none';
            if (loginPrompt) loginPrompt.style.display = 'block';
          }
      
          this.cart.items.forEach(item => {
            const cartItem = document.createElement('div');
            cartItem.className = 'cart-item';
      
            const img = document.createElement('img');
            img.src = item.image;
            img.alt = item.title;
      
            const itemInfo = document.createElement('div');
            itemInfo.className = 'cart-item-info';
      
            const title = document.createElement('h3');
            title.textContent = item.title;
      
            const genre = document.createElement('p');
            genre.textContent = item.genre;
      
            itemInfo.append(title, genre);
      
            const priceDiv = document.createElement('div');
            priceDiv.className = 'cart-item-price';
            priceDiv.textContent = `$${item.price.toFixed(2)}`;
      
            const removeBtn = document.createElement('button');
            removeBtn.className = 'btn remove-item';
            removeBtn.textContent = '×';
            removeBtn.dataset.title = item.title;
      
            removeBtn.addEventListener('click', (e) => {
              const title = e.target.dataset.title;
              this.removeFromCart(title);
              renderCart();
            });
      
            cartItem.append(img, itemInfo, priceDiv, removeBtn);
            cartList.appendChild(cartItem);
          });
      
          if (cartTotal) {
            cartTotal.textContent = `$${this.cart.totalPrice.toFixed(2)}`;
          }
        };
      
        renderCart();
      
        if (checkoutForm) {
          checkoutForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.placeOrder();
          });
        }
      }
  
showLibraryPage() {
  const libraryContainer = document.getElementById('libraryContainer');
  libraryContainer.innerHTML = '';

  if (!this.currentUser) {
    const authDiv = document.createElement('div');
    authDiv.className = 'auth-required';

    const msg = document.createElement('p');
    msg.textContent = 'Войдите, чтобы просмотреть свою библиотеку.';

    const loginLink = document.createElement('a');
    loginLink.href = 'index.html';
    loginLink.className = 'btn';
    loginLink.textContent = 'Войти';

    authDiv.append(msg, loginLink);
    libraryContainer.appendChild(authDiv);
    return;
  }

  const userGames = this.library.getAll(this.currentUser);

  if (userGames.length === 0) {
    const emptyDiv = document.createElement('div');
    emptyDiv.className = 'empty-library';

    const msg = document.createElement('p');
    msg.textContent = 'Ваша библиотека пуста.';

    const catalogLink = document.createElement('a');
    catalogLink.href = 'catalog.html';
    catalogLink.className = 'btn';
    catalogLink.textContent = 'Перейти в каталог';

    emptyDiv.append(msg, catalogLink);
    libraryContainer.appendChild(emptyDiv);
    return;
  }

  const heading = document.createElement('h2');
  heading.textContent = 'Ваша библиотека';
  libraryContainer.appendChild(heading);

  const gamesContainer = document.createElement('div');
  gamesContainer.className = 'library-games';

  userGames.forEach(entry => {
    const gameDiv = document.createElement('div');
    gameDiv.className = 'library-game';

    const img = document.createElement('img');
    img.src = entry.game.image;
    img.alt = entry.game.title;

    const infoDiv = document.createElement('div');
    infoDiv.className = 'library-game-info';

    const title = document.createElement('h3');
    title.textContent = entry.game.title;

    const date = document.createElement('p');
    date.textContent = `Добавлено: ${new Date(entry.date).toLocaleDateString()}`;

    const playBtn = document.createElement('a');
    playBtn.href = `game.html?title=${encodeURIComponent(entry.game.title)}`;
    playBtn.className = 'btn';
    playBtn.textContent = 'Играть';

    infoDiv.append(title, date, playBtn);
    gameDiv.append(img, infoDiv);
    gamesContainer.appendChild(gameDiv);
  });

  libraryContainer.appendChild(gamesContainer);
}

      
  
    showProfilePage() {
        if (!this.currentUser) {
          window.location.href = 'index.html';
          return;
        }
      
        const profileContainer = document.getElementById('profileContainer');
        profileContainer.innerHTML = ''; // Очищаем контейнер
      
        const headerDiv = document.createElement('div');
        headerDiv.className = 'profile-header';
      
        const avatar = document.createElement('img');
        avatar.src = this.currentUser.avatar;
        avatar.alt = 'Аватар';
        avatar.className = 'profile-avatar';
      
        const nickname = document.createElement('h1');
        nickname.textContent = this.currentUser.nickname;
      
        const nameP = document.createElement('p');
        nameP.textContent = this.currentUser.name;
      
        const emailP = document.createElement('p');
        emailP.textContent = this.currentUser.email;
      
        headerDiv.append(avatar, nickname, nameP, emailP);
      
        const actionsDiv = document.createElement('div');
        actionsDiv.className = 'profile-actions';
      
        const editBtn = document.createElement('button');
        editBtn.className = 'btn';
        editBtn.id = 'editProfile';
        editBtn.textContent = 'Редактировать профиль';
      
        const fundsBtn = document.createElement('button');
        fundsBtn.className = 'btn';
        fundsBtn.id = 'addFunds';
        fundsBtn.textContent = 'Пополнить баланс';
      
        actionsDiv.append(editBtn, fundsBtn);
      
        const statsDiv = document.createElement('div');
        statsDiv.className = 'profile-stats';
      
        const gamesStat = document.createElement('div');
        gamesStat.className = 'stat';
        const gamesCount = document.createElement('h3');
        gamesCount.textContent = this.library.getAll().length;
        const gamesLabel = document.createElement('p');
        gamesLabel.textContent = 'Игр в библиотеке';
        gamesStat.append(gamesCount, gamesLabel);
      
        const ordersStat = document.createElement('div');
        ordersStat.className = 'stat';
        const ordersCount = document.createElement('h3');
        ordersCount.textContent = this.orders.filter(o => o.user.email === this.currentUser.email).length;
        const ordersLabel = document.createElement('p');
        ordersLabel.textContent = 'Заказов';
        ordersStat.append(ordersCount, ordersLabel);
      
        statsDiv.append(gamesStat, ordersStat);
      
        profileContainer.append(headerDiv, actionsDiv, statsDiv);
      
        editBtn.addEventListener('click', () => {
          this.showEditProfileModal();
        });
      
        fundsBtn.addEventListener('click', () => {
          this.showAddFundsModal();
        });
      }
      
  
    showOrdersPage() {
        if (!this.currentUser) {
          window.location.href = 'index.html';
          return;
        }
      
        const ordersContainer = document.getElementById('ordersContainer');
        ordersContainer.innerHTML = ''; // Очищаем контейнер
      
        const userOrders = this.orders.filter(o => o.user.email === this.currentUser.email);
      
        if (userOrders.length === 0) {
          const emptyDiv = document.createElement('div');
          emptyDiv.className = 'empty-orders';
      
          const msg = document.createElement('p');
          msg.textContent = 'У вас пока нет заказов';
      
          const link = document.createElement('a');
          link.href = 'catalog.html';
          link.className = 'btn';
          link.textContent = 'Перейти в каталог';
      
          emptyDiv.append(msg, link);
          ordersContainer.appendChild(emptyDiv);
          return;
        }
      
        const title = document.createElement('h2');
        title.textContent = 'Ваши заказы';
        ordersContainer.appendChild(title);
      
        const ordersList = document.createElement('div');
        ordersList.className = 'orders-list';
      
        userOrders.forEach(order => {
          const orderCard = document.createElement('div');
          orderCard.className = 'order-card';
      
          const orderHeader = document.createElement('div');
          orderHeader.className = 'order-header';
      
          const orderTitle = document.createElement('h3');
          orderTitle.textContent = `Заказ #${order.number}`;
      
          const statusSpan = document.createElement('span');
          statusSpan.className = 'order-status';
          statusSpan.textContent = order.status;
      
          orderHeader.append(orderTitle, statusSpan);
      
          const orderDetails = document.createElement('div');
          orderDetails.className = 'order-details';
      
          const dateP = document.createElement('p');
          dateP.innerHTML = `<strong>Дата:</strong> ${new Date(order.dateTime).toLocaleString()}`;
      
          const totalP = document.createElement('p');
          totalP.innerHTML = `<strong>Сумма:</strong> $${order.total.toFixed(2)}`;
      
          const methodP = document.createElement('p');
          methodP.innerHTML = `<strong>Способ оплаты:</strong> ${order.paymentMethod}`;
      
          orderDetails.append(dateP, totalP, methodP);
      
          const orderGames = document.createElement('div');
          orderGames.className = 'order-games';
      
          const gamesTitle = document.createElement('h4');
          gamesTitle.textContent = 'Игры:';
      
          const gameList = document.createElement('ul');
      
          order.items.forEach(item => {
            const gameItem = document.createElement('li');
            gameItem.textContent = `${item.title} - $${item.price.toFixed(2)}`;
            gameList.appendChild(gameItem);
          });
      
          orderGames.append(gamesTitle, gameList);
      
          orderCard.append(orderHeader, orderDetails, orderGames);
          ordersList.appendChild(orderCard);
        });
      
        ordersContainer.appendChild(ordersList);
      }
       
  
    showProfileModal() {
        if (!this.currentUser) return;
      
        const modal = document.createElement('div');
        modal.className = 'modal';
      
        const modalContent = document.createElement('div');
        modalContent.className = 'modal-content';
      
        const closeSpan = document.createElement('span');
        closeSpan.className = 'close-modal';
        closeSpan.textContent = '×';
      
        const title = document.createElement('h2');
        title.textContent = 'Ваш профиль';
      
        const profileInfo = document.createElement('div');
        profileInfo.className = 'profile-info';
      
        const avatarImg = document.createElement('img');
        avatarImg.src = this.currentUser.avatar;
        avatarImg.alt = 'Аватар';
        avatarImg.className = 'profile-avatar';
      
        const namePara = document.createElement('p');
        namePara.innerHTML = `<strong>Имя:</strong> ${this.currentUser.name}`;
      
        const nickPara = document.createElement('p');
        nickPara.innerHTML = `<strong>Ник:</strong> ${this.currentUser.nickname}`;
      
        const emailPara = document.createElement('p');
        emailPara.innerHTML = `<strong>Email:</strong> ${this.currentUser.email}`;
      
        const balancePara = document.createElement('p');
        balancePara.innerHTML = `<strong>Баланс:</strong> $${this.currentUser.balance.toFixed(2)}`;
      
        const modalActions = document.createElement('div');
        modalActions.className = 'modal-actions';
      
        const editBtn = document.createElement('button');
        editBtn.className = 'btn';
        editBtn.id = 'modalEditProfile';
        editBtn.textContent = 'Редактировать';
      
        const fundsBtn = document.createElement('button');
        fundsBtn.className = 'btn';
        fundsBtn.id = 'modalAddFunds';
        fundsBtn.textContent = 'Пополнить баланс';
      
        profileInfo.append(avatarImg, namePara, nickPara, emailPara, balancePara);
        modalActions.append(editBtn, fundsBtn);
        modalContent.append(closeSpan, title, profileInfo, modalActions);
        modal.appendChild(modalContent);
        document.body.appendChild(modal);
      
        closeSpan.addEventListener('click', () => modal.remove());
        editBtn.addEventListener('click', () => {
          modal.remove();
          this.showEditProfileModal();
        });
        fundsBtn.addEventListener('click', () => {
          modal.remove();
          this.showAddFundsModal();
        });
      
        modal.addEventListener('click', (e) => {
          if (e.target === modal) modal.remove();
        });
      }
  
      showEditProfileModal() {
        const modal = document.createElement('div');
        modal.className = 'modal';
      
        const modalContent = document.createElement('div');
        modalContent.className = 'modal-content';
      
        const closeSpan = document.createElement('span');
        closeSpan.className = 'close-modal';
        closeSpan.textContent = '×';
      
        const title = document.createElement('h2');
        title.textContent = 'Редактирование профиля';
      
        const form = document.createElement('form');
        form.id = 'editProfileForm';
      
        const nameGroup = this.createFormGroup('editName', 'Имя:', 'text', this.currentUser.name, true);
        
        const nickGroup = this.createFormGroup('editNickname', 'Ник:', 'text', this.currentUser.nickname, true);
        
        const avatarGroup = this.createFormGroup('editAvatar', 'Ссылка на аватар:', 'text', this.currentUser.avatar);

        const passGroup = this.createFormGroup('editPassword', 'Новый пароль (оставьте пустым, чтобы не менять):', 'password', '');
      
        const submitBtn = document.createElement('button');
        submitBtn.type = 'submit';
        submitBtn.className = 'btn';
        submitBtn.textContent = 'Сохранить';
      
        form.append(nameGroup, nickGroup, avatarGroup, passGroup, submitBtn);
        modalContent.append(closeSpan, title, form);
        modal.appendChild(modalContent);
        document.body.appendChild(modal);
      
        closeSpan.addEventListener('click', () => modal.remove());
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          this.updateProfile(
            document.getElementById('editName').value,
            document.getElementById('editNickname').value,
            document.getElementById('editAvatar').value,
            document.getElementById('editPassword').value
          );
          modal.remove();
        });
      
        modal.addEventListener('click', (e) => {
          if (e.target === modal) modal.remove();
        });
      }
      
      createFormGroup(id, labelText, inputType, value, required = false) {
        const group = document.createElement('div');
        group.className = 'form-group';
      
        const label = document.createElement('label');
        label.htmlFor = id;
        label.textContent = labelText;
      
        const input = document.createElement('input');
        input.type = inputType;
        input.id = id;
        input.value = value;
        if (required) input.required = true;
      
        group.append(label, input);
        return group;
      }
  
      showAddFundsModal() {
        const modal = document.createElement('div');
        modal.className = 'modal';
      
        const modalContent = document.createElement('div');
        modalContent.className = 'modal-content';
      
        const closeSpan = document.createElement('span');
        closeSpan.className = 'close-modal';
        closeSpan.textContent = '×';
      
        const title = document.createElement('h2');
        title.textContent = 'Пополнение баланса';
      
        const balanceDiv = document.createElement('div');
        balanceDiv.className = 'current-balance';
        balanceDiv.textContent = `Текущий баланс: $${this.currentUser.balance.toFixed(2)}`;
      
        const form = document.createElement('form');
        form.id = 'addFundsForm';
      
        const amountGroup = this.createFormGroup('amount', 'Сумма ($):', 'number', '10', true);
        const amountInput = amountGroup.querySelector('input');
        amountInput.min = '1';
        amountInput.max = '1000';
      
        const cardGroup = this.createFormGroup('cardNumber', 'Номер карты:', 'text', '', true);
        const cardInput = cardGroup.querySelector('input');
        cardInput.placeholder = '1234 5678 9012 3456';

        const formRow = document.createElement('div');
        formRow.className = 'form-row';
      
        const expiryGroup = this.createFormGroup('expiry', 'Срок действия:', 'text', '', true);
        const expiryInput = expiryGroup.querySelector('input');
        expiryInput.placeholder = 'MM/YY';
      
        const cvvGroup = this.createFormGroup('cvv', 'CVV:', 'text', '', true);
        const cvvInput = cvvGroup.querySelector('input');
        cvvInput.placeholder = '123';
      
        formRow.append(expiryGroup, cvvGroup);
      
        const submitBtn = document.createElement('button');
        submitBtn.type = 'submit';
        submitBtn.className = 'btn';
        submitBtn.textContent = 'Пополнить';
      
        form.append(amountGroup, cardGroup, formRow, submitBtn);
        modalContent.append(closeSpan, title, balanceDiv, form);
        modal.appendChild(modalContent);
        document.body.appendChild(modal);
      
        closeSpan.addEventListener('click', () => modal.remove());
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const amount = parseFloat(document.getElementById('amount').value);
          this.addFunds(amount);
          modal.remove();
        });
      
        modal.addEventListener('click', (e) => {
          if (e.target === modal) modal.remove();
        });
      }
  
    findGame(title) {
      return this.games.find(g => g.title === title);
    }
  
    addToCart(title) {
      const game = this.findGame(title);
      if (!game) return false;
  
      if (game.price === 0) {
        const order = new Order(
          this.currentUser,
          'Free',
          new Date().toISOString(),
          'FREE-' + Date.now(),
          [game],
          0
        );
        
        this.library.addGame(game, order, this.currentUser);
        this.save('library', this.library.entries);
        this.showSuccess(`${game.title} добавлена в вашу библиотеку!`);
        return true;
      }
  
      const added = this.cart.add(game);
      if (added) {
        this.showSuccess(`${game.title} добавлена в корзину!`);
      } else {
        this.showError('Эта игра уже есть в вашей корзине!');
      }
      return added;
    }
  
    removeFromCart(title) {
      this.cart.remove(title);
      this.showSuccess('Игра удалена из корзины');
    }
  
    placeOrder() {
      if (!this.currentUser) {
        this.showError('Войдите в аккаунт перед оформлением заказа!');
        return false;
      }

      if (this.cart.items.length === 0) {
        this.showError('Ваша корзина пуста!');
        return false;
      }

       const paymentMethod = 'balance';

      if (this.currentUser.balance < this.cart.totalPrice) {
        this.showError('Недостаточно средств на балансе!');
        return false;
      }

      const order = new Order(
        this.currentUser,
        paymentMethod,
        new Date().toISOString(),
        'Order' + Date.now(),
        this.cart.items,
        this.cart.totalPrice
      );

      this.currentUser.balance -= this.cart.totalPrice;
      this.users = this.users.map(u =>
      u.email === this.currentUser.email ? this.currentUser : u
      );
      this.save('users', this.users);
      this.save('currentUser', this.currentUser);

      this.cart.items.forEach(game => {
        this.library.addGame(game, order, this.currentUser);
      });

      this.orders.push(order);
      this.save('orders', this.orders);

      this.cart.clear();

      this.showSuccess(`Заказ #${order.number} оформлен успешно!`);
      setTimeout(() => {
        window.location.href = 'library.html';
      }, 1500);

      return true;
    }
  
    updateProfile(name, nickname, avatar, newPassword) {
      this.currentUser.name = name;
      this.currentUser.nickname = nickname;
      this.currentUser.avatar = avatar || 'default-avatar.jpg';
  
      if (newPassword) {
        this.currentUser.password = newPassword;
      }
  
      this.users = this.users.map(u => 
        u.email === this.currentUser.email ? this.currentUser : u
      );
  
      this.save('users', this.users);
      this.save('currentUser', this.currentUser);
  
      this.showSuccess('Профиль обновлен!');
      this.updateNavbar();
    }
  
    addFunds(amount) {
      this.currentUser.balance += amount;
      this.users = this.users.map(u => 
        u.email === this.currentUser.email ? this.currentUser : u
      );
      
      this.save('users', this.users);
      this.save('currentUser', this.currentUser);
      
      this.showSuccess(`Баланс пополнен на $${amount.toFixed(2)}!`);
    }
  
    bindAuthForms() {
      const registerForm = document.getElementById('registerForm');
      const loginForm = document.getElementById('loginForm');
  
      if (registerForm) {
        registerForm.addEventListener('submit', (e) => {
          e.preventDefault();
          this.register();
        });
      }
  
      if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
          e.preventDefault();
          this.login();
        });
      }
    }
  
    showError(message) {
      const alert = document.createElement('div');
      alert.className = 'alert error';
      alert.textContent = message;
      document.body.appendChild(alert);
      
      setTimeout(() => {
        alert.remove();
      }, 3000);
    }
  
    showSuccess(message) {
      const alert = document.createElement('div');
      alert.className = 'alert success';
      alert.textContent = message;
      document.body.appendChild(alert);
      
      setTimeout(() => {
        alert.remove();
      }, 3000);
    }
  }
  
  document.addEventListener('DOMContentLoaded', () => {
    const app = new App();

    if (window.location.pathname.includes('library.html')) {
    app.showLibraryPage();
    }

    const logout = document.getElementById('logoutLink');
    if (logout) {
    logout.addEventListener('click', (e) => {
      e.preventDefault();
      app.logout();
    });
  }

  });