'use strict';

// // Описаний у документації
// import iziToast from 'izitoast';
// // Додатковий імпорт стилів
// import 'izitoast/dist/css/iziToast.min.css';

/////////////////////////////////////////////////
/////////////////////////////////////////////////
// BANKIST APP

// Data
const account1 = {
  owner: 'Anna Olieinik',
  movements: [200, 450, -400, 3000, -650, -130, 70, 1300],
  interestRate: 1.2, // %
  pin: 1111,
};

const account2 = {
  owner: 'Olha Shapoval',
  movements: [5000, 3400, -150, -790, -3210, -1000, 8500, -30],
  interestRate: 1.5,
  pin: 2222,
};

const account3 = {
  owner: 'Daniil Levytskyi',
  movements: [200, -200, 340, -300, -20, 50, 400, -460],
  interestRate: 0.7,
  pin: 3333,
};

const account4 = {
  owner: 'Sofia Avramenko',
  movements: [430, 1000, 700, 50, 90],
  interestRate: 1,
  pin: 4444,
};

const accounts = [account1, account2, account3, account4];

let accountUser;

// Elements
const labelWelcome = document.querySelector('.welcome');
const labelDate = document.querySelector('.date');
const labelBalance = document.querySelector('.balance__value');
const labelSumIn = document.querySelector('.summary__value--in');
const labelSumOut = document.querySelector('.summary__value--out');
const labelSumInterest = document.querySelector('.summary__value--interest');
const labelTimer = document.querySelector('.timer');

const containerApp = document.querySelector('.app');
const containerMovements = document.querySelector('.movements');

const btnLogin = document.querySelector('.login__btn');
const btnTransfer = document.querySelector('.form__btn--transfer');
const btnLoan = document.querySelector('.form__btn--loan');
const btnClose = document.querySelector('.form__btn--close');
const btnSort = document.querySelector('.btn--sort');

const inputLoginUsername = document.querySelector('.login__input--user');
const inputLoginPin = document.querySelector('.login__input--pin');
const inputTransferTo = document.querySelector('.form__input--to');
const inputTransferAmount = document.querySelector('.form__input--amount');
const inputLoanAmount = document.querySelector('.form__input--loan-amount');
const inputCloseUsername = document.querySelector('.form__input--user');
const inputClosePin = document.querySelector('.form__input--pin');

/////////////////////////////////////////////////

/////////////////////////////////////////////////

const printAcc = function (accountUser) {
  displayMovement(accountUser);
  displayTotalBalance(accountUser);
  calcDisplaySummery(accountUser);
};

const displayMovement = function (account, sort = false) {
  containerMovements.innerHTML = '';
  const mov = sort
    ? account.movements.slice().sort((a, b) => a - b)
    : account.movements;
  mov.forEach((mov, i) => {
    const type = mov > 0 ? 'deposit' : 'withdrawal';

    const html = `<div class="movements__row">
          <div class="movements__type movements__type--${type}">${
      i + 1
    } ${type}</div>
          <div class="movements__value">${mov.toFixed(2)} €</div>
        </div>`;

    containerMovements.insertAdjacentHTML('afterbegin', html);
  });
};

const createUserName = function (accounts) {
  accounts.forEach(account => {
    account.username = account.owner
      .toLowerCase()
      .split(' ')
      .map(name => {
        return name.at(0);
      })
      .join('');

    // console.log(account);
  });
};

createUserName(accounts);

const displayTotalBalance = function (account) {
  account.balance = account.movements.reduce(
    (acum, current) => acum + current,
    0
  );

  labelBalance.textContent = `${account.balance.toFixed(2)} €`;

  // console.log(balance);
};

const calcDisplaySummery = function (account) {
  const income = account.movements
    .filter(mov => mov > 0)
    .reduce((acum, mov) => acum + mov, 0);

  labelSumIn.textContent = `${income.toFixed(2)} €`;

  const outcome = account.movements
    .filter(mov => mov < 0)
    .reduce((acum, mov) => acum + mov, 0);

  labelSumOut.textContent = `${Math.abs(outcome.toFixed(2))} €`;

  const interest = account.movements
    .filter(mov => mov > 0)
    .map(mov => (mov * account.interestRate) / 100)
    .reduce((acum, mov) => acum + mov, 0);
  labelSumInterest.textContent = `${interest.toFixed(2)} €`;
};

btnLogin.addEventListener('click', function (e) {
  e.preventDefault();
  const inputName = inputLoginUsername.value.trim();
  const inputPin = inputLoginPin.value.trim();
  accountUser = accounts.find(
    name => name.username === inputName && name.pin === Number(inputPin)
  );

  // if (accountUser?.pin === Number(inputPin)) {
  if (accountUser) {
    // inputLoginUsername.value = '';
    // inputLoginPin.value = '';
    inputLoginUsername.value = inputLoginPin.value = '';
    inputLoginPin.blur();
    inputLoginUsername.blur();

    containerApp.style.opacity = 100;
    labelWelcome.textContent = `Welcome back, ${accountUser.owner
      .split(' ')
      .at(0)}`;

    printAcc(accountUser);
  } else {
    containerApp.style.opacity = 0;
    iziToast.error({
      title: 'Error',
      message: 'Check your USER name or pin',
    });
  }
});

btnTransfer.addEventListener('click', function (e) {
  e.preventDefault();

  const transferTo = inputTransferTo.value;
  const amountTransferTo = Number(inputTransferAmount.value);

  // console.log(transferTo);
  const accTransferTo = accounts.find(acc => acc.username === transferTo);

  if (accTransferTo) {
    if (
      amountTransferTo > 0 &&
      amountTransferTo <= accountUser.balance &&
      accTransferTo !== accountUser.username
    ) {
      accountUser.movements.push(-amountTransferTo);
      accTransferTo.movements.push(amountTransferTo);
      printAcc(accountUser);
      inputTransferTo.value = inputTransferAmount.value = '';
    } else {
      iziToast.error({
        title: 'Error',
        message: 'Don`t enought money or incorect user name',
      });
    }
  } else {
    iziToast.error({
      title: 'Error',
      message: 'Incorect user name',
    });
  }
});

btnLoan.addEventListener('click', function (e) {
  e.preventDefault();

  const amountLoan = Number(inputLoanAmount.value);
  if (accountUser.movements.some(mov => mov >= amountLoan * 0.1)) {
    accountUser.movements.push(Math.floor(amountLoan));
    inputLoanAmount.value = '';
    printAcc(accountUser);
  }
});

btnClose.addEventListener('click', function (e) {
  e.preventDefault();

  const closeAcc = inputCloseUsername.value;
  const closeAccPin = Number(inputClosePin.value);

  if (
    closeAcc &&
    closeAcc === accountUser.username &&
    accountUser.pin === closeAccPin
  ) {
    const index = accounts.findIndex(acc => acc.username === closeAcc);
    accounts.splice(index, 1);
    containerApp.style.opacity = 0;
    labelWelcome.textContent = 'Login to get started';
  } else {
    iziToast.error({
      title: 'Error',
      message: 'Incorect user name or pin',
    });
  }
  inputCloseUsername.value = inputClosePin.value = '';
});

let sorted = false;
btnSort.addEventListener('click', function (e) {
  e.preventDefault();
  displayMovement(accountUser, !sorted);
  sorted = !sorted;
});
