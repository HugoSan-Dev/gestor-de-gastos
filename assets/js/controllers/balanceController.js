import { getBalance } from "../Storage/balanceLocalStorage.js";
import { totalMovements } from "../Storage/movementsLocalStorage.js";
import { currencyFormatter } from "../utils.js";
import { getRates, formatAmount } from "../apis/openER.js";
import { findLargestCategoryMovements } from "../Storage/movementsLocalStorage.js";

async function showBalance(){
    const currentBalance = getBalance()
    if (currentBalance == null) return console.warn("Error Controller: No existe un saldo")
    const KEY_MONEY_SELECT = "MONEY"
    const rates = await getRates()
    let select = JSON.parse(localStorage.getItem(KEY_MONEY_SELECT));
    if(!select) select = "PEN"

    const $card = document.querySelector(".card-balance")
    if(!$card) return console.warn("Error: No se encontro elemento en el DOM");
    $card.querySelector(".card-mount").textContent = `${formatAmount(currentBalance, select,rates)}`
    $card.querySelector(".card-type").textContent = `${totalMovements()} gastos registrados`
    $card.querySelector(".card-mount").setAttribute("attr-card-amount",currentBalance);

}

function showHigherCategory(){
    const KEY_MOVEMENT = "MOVEMENTS"
    const movements = localStorage.getItem(KEY_MOVEMENT)
    if(!movements) return console.warn("Error: No existen Movimientos") 
    
    const $card = document.querySelector(".card-category")
    if(!$card) return console.warn("Error: No se encontro elemento en el DOM");

    const max = findLargestCategoryMovements()

    $card.querySelector(".card-mount").textContent = `${max[0]}`
}


export {showBalance,showHigherCategory}