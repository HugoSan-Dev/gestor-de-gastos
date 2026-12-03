import { formatAmount } from "../apis/openER.js";

export default function movementsComponent(data, { rates, select }){
    const $modal = document.getElementById("modal-delete")
    const {id, description, createDate, category, amount} = data
    const formatted = formatAmount(amount, select, rates)

    const template = document.createElement("template")
    template.innerHTML = `
        <div class="row">
            <div class="column">
                <div class="point"></div>
            </div>
            <div class="column">
                <p class="description"></p>
                <p class="date"></p>
            </div>
            <div class="column">
                <p class="category"></p>
            </div>
            <div class="column amount"></div>
            <div class="column btn-delete">
                <img class="icon-delete" src="assets/icons/delete.png" alt="Borrar">
            </div>
        </div>
    `.trim();

    const row = template.content.firstElementChild;
    row.id = id

    row.querySelector(".description").textContent = description
    row.querySelector(".date").textContent = createDate
    row.querySelector(".category").textContent = category
    row.querySelector(".amount").textContent = formatted
    row.querySelector(".amount").setAttribute("attr-amount", amount)

    row.querySelector(".point").classList.add(`color-${category}`)
    row.querySelector(".category").classList.add(`color-${category}-chip`)

    row.querySelector(".btn-delete").addEventListener("click", () => {
        if(!$modal) return
        $modal.querySelector(".modal-delete-description").textContent =
            `${description} - ${formatted}. Esta acción no se puede deshacer.`
        $modal.dataset.id = id
        $modal.showModal();
    })

    return row
}