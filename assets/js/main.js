import { allMovementController, registerMovementController, deleteMovementController, showCategoryMovementsControllers } from '../js/controllers/movementsControllers.js';
import { initMovement } from './Storage/movementsLocalStorage.js';
import { generarId } from './utils.js';
import { required, maxLength } from './validator.js';
import { initBalance, UpdateBalance } from './Storage/balanceLocalStorage.js';
import { showBalance, showHigherCategory } from './controllers/balanceController.js';
import { getRates, formatAmount } from './apis/openER.js';
import showError from './ShowErrorForm/showError.js';
import movementsComponent from './components/movementsComponents.js';
import toastComponent from './components/toastComponent.js';

function readForm() {
    return {
        description: document.getElementById('description'),
        amount: document.getElementById("amount"),
        createDate: document.getElementById("createDate"),
        category: document.getElementById("category")
    }
}


function hasErrors(data, $form) {
    const schema = {
        description: [required(data.description.value), maxLength(data.description.value, 30)],
        amount: [required(data.amount.value)],
        createDate: [required(data.createDate.value)],
        category: [required(data.category.value)]
    }

    if (showError(schema, $form)) return true;


    if (!(Number(data.amount.value) > 0)) {
        alert("El monto no puede ser menor que 0")
        return true
    }
    return false;
}

function cleanErrors() {
    document.querySelectorAll('.input-clean').forEach(input => input.style.border = "1px solid var(--color-border)")
    document.querySelectorAll('.restriccion').forEach(element => { element.textContent = "" })
}

function saveMovement(movement) {
    if (UpdateBalance(movement.amount, 'decrement') === 'Saldo insuficiente') {
        alert('No tienes saldo suficiente');
        return false;
    }

    if (registerMovementController(movement) != 1) {
        UpdateBalance(movement.amount, 'increment');
        alert('No se pudo registrar el gasto, inténtalo luego');
        return false;
    }

    return true;
}

async function renderCurrency() {
    try {
        const rates = await getRates();
        const money = getSelectedMoney();

        document.querySelectorAll('.row .amount').forEach($amount => {
            $amount.textContent = formatAmount($amount.getAttribute('attr-amount'), money, rates);
        });

        const $balance = document.querySelector('.card-balance .card-mount');
        if ($balance) {
            $balance.textContent = formatAmount($balance.getAttribute('attr-card-amount'), money, rates);
        }
    } catch (error) {
        console.error('No se pudo convertir la moneda:', error);
    }
}


function handleSubmit(event) {
    event.preventDefault()

    const $form = event.currentTarget;
    cleanErrors()

    const data = readForm();

    if (hasErrors(data, $form)) return;
    const movement = {
        id: generarId(),
        amount: $form.amount.value,
        description: $form.description.value,
        createDate: $form.createDate.value,
        category: $form.category.value
    }

    if (!saveMovement(movement)) return;

    movementsComponent(movement);


    toastComponent({
        id: movement.id,
        icon: 'assets/icons/check.png',
        type: 'toast-register',
        description: 'Gasto agregado'
    })

    $form.reset();
    $form.classList.remove('expense-show-mobile');
    showBalance()
    showHigherCategory()
    renderCurrency()
}

function initMovementForm() {
    document.querySelector('.expense')?.addEventListener('submit', handleSubmit)
}

function deleteMovementForm() {
    const $btnAceptar = document.getElementById("btnAceptar")
    const $btnCancelar = document.getElementById("btnCancelar")
    if (!$btnAceptar || !$btnCancelar) return

    const $modal = document.getElementById("modal-delete")

    $btnCancelar.addEventListener('click', () => {
        $modal.dataset.id = ""
        $modal.querySelector('.modal-delete-description').textContent = ""
        $modal.close()
    })

    $btnAceptar.addEventListener('click', () => {
        const toast = {
            id: $modal.dataset.id,
            icon: "assets/icons/trash.png",
            type: "toast-delete",
            description: "Gasto eliminado",
            recover: 1
        }
        let elementDelete = deleteMovementController($modal.getAttribute("data-id"))

        $modal.dataset.id = ""
        $modal.querySelector('.modal-delete-description').textContent = ""

        $modal.close()
        toastComponent(toast, elementDelete)
        showHigherCategory()

    })
}


function filterCategoryMovement() {
    let $filtersItems = document.querySelectorAll(".filters-item")
    if (!$filtersItems) return
    $filtersItems.forEach(filter => {
        filter.addEventListener("click", () => {
            const category = filter.id
            activeCategoryElement(category)
            if (category !== "all") return showCategoryMovementsControllers(category)
            allMovementController()
            showHigherCategory()
        })
    })
}

function activeCategoryElement(category) {
    const $categorys = document.querySelectorAll(".filters-item")
    $categorys.forEach(element => {
        if (element.classList.contains("filters-item-active")) {
            return element.classList.remove("filters-item-active")
        }
    })
    document.getElementById(category).classList.add("filters-item-active")
}

function showFormMobile() {
    const btnAddMobile = document.querySelector(".btn-add-mobile")
    const $expense = document.querySelector(".expense")
    btnAddMobile.addEventListener("click", () => {
        console.log($expense)
        $expense.classList.add("expense-show-mobile")
    })
}

function hiddenFormMobile() {
    const btnExitMobile = document.querySelector(".btn-exit")
    const $expense = document.querySelector(".expense")
    btnExitMobile.addEventListener("click", () => {
        console.log($expense)
        $expense.classList.remove("expense-show-mobile")
    })
}
async function initSelectMoney() {
    const $pen = document.getElementById("pen");
    const $usd = document.getElementById("usd");

    const $labelInit = document.querySelectorAll(".label-init");

    const KEY_MONEY_SELECT = "MONEY";
    if (!$pen || !$usd) return;

    let select = JSON.parse(localStorage.getItem(KEY_MONEY_SELECT)) || "PEN";

    function updateActiveLabel(money) {
        $labelInit.forEach(element => {
            element.classList.toggle(
                "money-active",
                element.classList.contains(`label-${money.toLowerCase()}`)
            );
        });
    }

    updateActiveLabel(select);

    $pen.addEventListener("click", async () => {
        select = "PEN";
        localStorage.setItem(KEY_MONEY_SELECT, JSON.stringify(select));
        updateActiveLabel(select);
        await loadingDom();
    });

    $usd.addEventListener("click", async () => {
        select = "USD";
        localStorage.setItem(KEY_MONEY_SELECT, JSON.stringify(select));
        updateActiveLabel(select);
        await loadingDom();
    });
}

async function loadingDom() {
    const rates = await getRates()
    const KEY_MONEY_SELECT = "MONEY"
    let select = JSON.parse(localStorage.getItem(KEY_MONEY_SELECT))
    if (!select) select = 'PEN'

    const $rowMovements = document.querySelectorAll(".row")
    $rowMovements.forEach(element => {
        const amount = element.querySelector(".amount").getAttribute("attr-amount")
        element.querySelector(".amount").textContent = formatAmount(amount, select, rates)
    })

    const $card = document.querySelector(".card-balance")
    if (!$card) return console.warn("Error: No se encontro elemento en el DOM");

    let $amount = $card.querySelector(".card-mount")
    let cardAmount = $card.querySelector(".card-mount").getAttribute("attr-card-amount")
    $amount.textContent = formatAmount(cardAmount, select, rates)




}

function init() {
    initMovement()
    initBalance()
    initSelectMoney()
    initMovementForm()

    showBalance()
    showHigherCategory()
    allMovementController()
    deleteMovementForm()
    filterCategoryMovement()
    showFormMobile()
    hiddenFormMobile()
    getRates()
}


window.addEventListener('DOMContentLoaded', init)
