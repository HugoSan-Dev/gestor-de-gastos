import { movementsData } from "../config/movementsConfig.js"

const key = "MOVEMENTS"

function initMovement() {
    if (localStorage.getItem(key) ?? false) return
    localStorage.setItem(key, JSON.stringify(movementsData))
}

function getAllMovement() {
    const data = localStorage.getItem(key)
    if (!data) {
        console.log("Error: No se pudo obtener Movimientos - LS")
        return []
    }
    return JSON.parse(data)
}

function totalMovements() {
    return getAllMovement().length
}

function findCategoryMovement(category) {
    return getAllMovement().filter(m => m.category == category)
}

function findLargestCategoryMovements(byAmount = false) {
    const higher = {}
    const movements = getAllMovement()

    if (movements.length === 0) return null

    let total = 0

    for (const element of movements) {
        const value = byAmount ? Number(element.amount) : 1
        total += value

        if (higher[element.category]) {
            higher[element.category] += value
        } else {
            higher[element.category] = value
        }
    }

    if (total === 0) return null

    const [category, value] = Object.entries(higher).reduce((a, b) => b[1] > a[1] ? b : a)
    const percentage = Number(((value / total) * 100).toFixed(2))

    return { category, value, percentage }
}

function getAverageMovements() {
    const movements = getAllMovement()
    if (movements.length === 0) return null

    let total = 0
    for (const element of movements) {
        total += Number(element.amount)
    }

    const count = movements.length
    const average = Number((total / count).toFixed(2))

    return { average, count }
}

function normalize(text) {
    return String(text)
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim()
}

function searchMovements(query = "", category = "all") {
    const movements = getAllMovement()
    const search = normalize(query)

    return movements.filter(m => {
        const matchCategory = category === "all" || m.category === category
        const matchSearch = search === ""
            || normalize(m.description).includes(search)
            || String(m.amount).includes(search)

        return matchCategory && matchSearch
    })
}

function registerMovement(...object) {
    const data = localStorage.getItem(key)
    if (!data) return 0

    const movements = JSON.parse(data)
    movements.push(...object)

    localStorage.setItem(key, JSON.stringify(movements))

    return 1
}

function deleteMovement(id) {
    const movements = getAllMovement()
    const index = movements.findIndex(m => m.id == id)
    if (index === -1) return null

    const [deleted] = movements.splice(index, 1)
    localStorage.setItem(key, JSON.stringify(movements))

    return deleted
}

export {
    initMovement,
    getAllMovement,
    registerMovement,
    deleteMovement,
    findCategoryMovement,
    totalMovements,
    findLargestCategoryMovements,
    getAverageMovements,
    searchMovements
}