import { getAllMovement, registerMovement, deleteMovement, searchMovements } from "../Storage/movementsLocalStorage.js";
import movementsComponent from "../components/movementsComponents.js";
import { getRates } from "../apis/openER.js";
import { getSelectedCurrency } from "../utils.js";

const state = { search: "", category: "all" }
let renderId =0
const EMPTY_MESSAGES = {
    noData: ["Aún no hay gastos este mes", "Registra el primero y verás aquí tu resumen."],
    noResults: ["No existe este movimiento", "Búscalo de nuevo."],
    noCategory: ["Esta categoría aún no tiene gastos", "Inténtalo más tarde o registra uno nuevo."]
}

function setEmpty($empty, type){
    if(!$empty) return
    if(!type){
        $empty.style.display = "none"
        return
    }
    const [$title, $subtitle] = $empty.querySelectorAll("p")
    $title.textContent = EMPTY_MESSAGES[type][0]
    $subtitle.textContent = EMPTY_MESSAGES[type][1]
    $empty.style.display = "flex"
}
async function renderMovements(){
    const $movements = document.getElementById("table-movements")
    if (!$movements) return;

    const currentRender = ++renderId
    const $empty = $movements.querySelector(".data-empty")

    const all = getAllMovement()
    const results = searchMovements(state.search, state.category)

    let rates, select
    if(results.length > 0){
        rates = await getRates()
        if(currentRender !== renderId) return
        select = getSelectedCurrency()
    }

    $movements.querySelectorAll(".row").forEach(el => el.remove())

    if(all.length === 0) return setEmpty($empty, "noData")

    if(results.length === 0){
        const isSearching = state.search.trim() !== ""
        return setEmpty($empty, isSearching ? "noResults" : "noCategory")
    }

    setEmpty($empty, null)

    const fragment = document.createDocumentFragment()
    for (const data of [...results].reverse()) {
        fragment.appendChild(movementsComponent(data, { rates, select }))
    }
    $movements.appendChild(fragment)
}

function allMovementController(){
    state.category = "all"
    return renderMovements()
}

function showCategoryMovementsControllers(category){
    state.category = category
    return renderMovements()
}

function searchMovementsController(query){
    state.search = query
    return renderMovements()
}

function registerMovementController(form){
    const result = registerMovement(form)
    renderMovements()
    return result
}

function deleteMovementController(id){
    const deleted = deleteMovement(id)
    renderMovements()
    return deleted
}

export {
    renderMovements,
    allMovementController,
    showCategoryMovementsControllers,
    searchMovementsController,
    registerMovementController,
    deleteMovementController
}