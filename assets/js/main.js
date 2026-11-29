import { allMovementController, registerMovementController, deleteMovementController, showCategoryMovementsControllers } from '../js/controllers/movementsControllers.js';
import { initMovement } from './Storage/movementsLocalStorage.js';
import { generarId } from './utils.js';
import { required, maxLength } from './validator.js';
import { initBalance, UpdateBalance } from './Storage/balanceLocalStorage.js';
import { showBalance } from './controllers/balanceController.js';
import { getRates,formatAmount } from './apis/openER.js';
import showError from './ShowErrorForm/showError.js';
import movementsComponent from './components/movementsComponents.js';
import toastComponent from './components/toastComponent.js';

function formMovement() {
    const $register_HTML = document.getElementById("register")
    if (!$register_HTML) return

    $register_HTML.addEventListener('click', () => {
        const $restriccion = document.querySelectorAll(".restriccion")
        const $inputs = document.querySelectorAll(".input-clean")
        if (!$restriccion || !$inputs) return console.log("no se encontaro elementos: input , restriccion")

        $inputs.forEach(input => input.style.border = "1px solid var(--color-border)")
        $restriccion.forEach(element => { element.textContent = "" })

        const $formExpenses = document.querySelector(".expense")
        const $description = document.getElementById('description')
        const $amount = document.getElementById("amount")
        const $createDate = document.getElementById("createDate")
        const $category = document.getElementById("category")

        const schema = {
            description: [required($description.value), maxLength($description.value, 30)],
            amount: [required($amount.value)],
            createDate: [required($createDate.value)],
            category: [required($category.value)]
        }

        let pcall = showError(schema, $formExpenses)

        if (pcall) return console.log("¿Tiene errores? ", pcall)
        else console.log("No hubo error, pasa validación")

        const validated = {
            id: generarId(),
            description: $description.value,
            amount: parseFloat($amount.value),
            category: $category.value,
            createDate: $createDate.value
        }

        let deductBalance = UpdateBalance(validated.amount, 'decrement')
        if (deductBalance == "No hay saldo") return console.log(`deductBalance: No se registrara un movimiento`);
        
        const success = registerMovementController(validated)
        showBalance()

        if (success == 1) {
            console.log("Se registro cone exito - mostrar toast success")
            movementsComponent(validated)
            const toast = {
                id : validated.id,
                icon: "assets/icons/check.png",
                type: "toast-register",
                description: "Gasto agregado",
            }
            toastComponent(toast)

        } else {
            console.log("Hubo un problema en el registro - intentalo luego")
            return
        }
        $formExpenses.reset()

        const $expense = document.querySelector(".expense")
        $expense.classList.remove("expense-show-mobile")
    })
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
            id : $modal.dataset.id,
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
        })
    })
}

function activeCategoryElement(category) {
    const $categorys = document.querySelectorAll(".filters-item")
    $categorys.forEach(element => {
        if(element.classList.contains("filters-item-active")){
            return element.classList.remove("filters-item-active")
        }
    })
    document.getElementById(category).classList.add("filters-item-active")
}

function showFormMobile(){
    const btnAddMobile = document.querySelector(".btn-add-mobile")
    const $expense = document.querySelector(".expense")
    btnAddMobile.addEventListener("click", () =>{
        console.log($expense)
        $expense.classList.add("expense-show-mobile")
    })
}

function hiddenFormMobile(){
    const btnExitMobile = document.querySelector(".btn-exit")
    const $expense = document.querySelector(".expense")
    btnExitMobile.addEventListener("click", () =>{
        console.log($expense)
        $expense.classList.remove("expense-show-mobile")
    })
}
async function initSelectMoney(){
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

async function loadingDom(){
    const rates = await getRates()
    const KEY_MONEY_SELECT = "MONEY"
    let select = JSON.parse(localStorage.getItem(KEY_MONEY_SELECT))
    if(!select) select = 'PEN'

    const $rowMovements = document.querySelectorAll(".row")
    $rowMovements.forEach(element =>{
        const amount = element.querySelector(".amount").getAttribute("attr-amount")
        element.querySelector(".amount").textContent = formatAmount(amount,select,rates)
    })

    const $card = document.querySelector(".card-balance")
    if(!$card) return console.warn("Error: No se encontro elemento en el DOM");

    let $amount = $card.querySelector(".card-mount")
    let cardAmount = $card.querySelector(".card-mount").getAttribute("attr-card-amount")
    $amount.textContent = formatAmount(cardAmount,select,rates)

    

    
}

function initMethods() {
    initMovement()
    initBalance()
    initSelectMoney()

    showBalance()
    allMovementController()
    formMovement()
    deleteMovementForm()
    filterCategoryMovement()
    showFormMobile()
    hiddenFormMobile()
    getRates()
}


window.addEventListener('DOMContentLoaded', initMethods())
