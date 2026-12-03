import { getBalance } from "../Storage/balanceLocalStorage.js";
import { totalMovements, getAverageMovements, findLargestCategoryMovements } from "../Storage/movementsLocalStorage.js";
import { getSelectedCurrency } from "../utils.js";
import { getRates, formatAmount } from "../apis/openER.js";

async function showBalance(){
    const $card = document.querySelector(".card-balance")
    if(!$card) return console.warn("Error: No se encontro elemento en el DOM");

    const currentBalance = getBalance()
    if (currentBalance == null) return console.warn("Error Controller: No existe un saldo")

    const rates = await getRates()
    const select = getSelectedCurrency()
    const total = totalMovements()
    const label = total === 1 ? "gasto registrado" : "gastos registrados"

    const $mount = $card.querySelector(".card-mount")
    $mount.textContent = formatAmount(currentBalance, select, rates)
    $mount.setAttribute("attr-card-amount", currentBalance)
    $card.querySelector(".card-type").textContent = `${total} ${label}`
}

function showHigherCategory(){
    const $card = document.querySelector(".card-category")
    if(!$card) return console.warn("Error: No se encontro elemento en el DOM");

    // true = por monto gastado | false = por cantidad de movimientos
    const top = findLargestCategoryMovements(true)

    if(!top){
        $card.querySelector(".card-mount").textContent = "—"
        $card.querySelector(".card-type").textContent = "Sin gastos aún"
        return
    }

    $card.querySelector(".card-mount").textContent = top.category
    $card.querySelector(".card-type").textContent = `${top.percentage}% de tus gastos`
}

async function showAverage(){
    const $card = document.querySelector(".card-average")
    if(!$card) return console.warn("Error: No se encontro elemento en el DOM");

    const result = getAverageMovements()

    if(!result){
        $card.querySelector(".card-mount").textContent = "—"
        $card.querySelector(".card-type").textContent = "Sin gastos aún"
        return
    }

    const rates = await getRates()
    const select = getSelectedCurrency()
    const label = result.count === 1 ? "movimiento" : "movimientos"

    $card.querySelector(".card-mount").textContent = formatAmount(result.average, select, rates)
    $card.querySelector(".card-type").textContent = `Entre ${result.count} ${label}`
}

function refreshSummary(){
    showBalance()
    showHigherCategory()
    showAverage()
}

export { showBalance, showHigherCategory, showAverage, refreshSummary }