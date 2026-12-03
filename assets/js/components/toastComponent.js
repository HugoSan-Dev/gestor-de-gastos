import { registerMovementController } from "../controllers/movementsControllers.js"
import { UpdateBalance } from "../Storage/balanceLocalStorage.js"
import { refreshSummary } from "../controllers/balanceController.js"

export default function toastComponent(data, movement){
    const $toast = document.querySelector(".toast")
    if(!$toast) return

    const {id, icon, type, description, recover = "none"} = data

    const template = document.createElement("template")
    template.innerHTML = `
        <div class="${type}">
            <div class="toast-description d-flex g-1 a-items-center">
                <img src="${icon}" alt="icon">
                <span class="toast-text"></span>
            </div>
            <p data-id-toast="${recover === "none" ? "" : id}" class="${recover === "none" ? "hidden" : "toast-deshacer show-item"}">Deshacer</p>
        </div>
    `.trim()

    const toast = template.content.firstElementChild
    toast.querySelector(".toast-text").textContent = description
    $toast.prepend(toast)

    const timer = setTimeout(() => toast.remove(), 9000)

    const $deshacer = toast.querySelector(".toast-deshacer")
    if(!$deshacer || !movement) return

    UpdateBalance(movement.amount, 'increment')
    refreshSummary()

    let used = false

    $deshacer.addEventListener("click", () => {
        if(used) return
        used = true

        clearTimeout(timer)
        toast.remove()

        UpdateBalance(movement.amount, 'decrement')
        registerMovementController(movement)
        refreshSummary()
    }, { once: true })
}