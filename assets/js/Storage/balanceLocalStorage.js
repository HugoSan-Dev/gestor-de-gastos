const KEY = "BALANCE"

function initBalance() {
    const balance = localStorage.getItem(KEY)
    if (balance == null) {
        localStorage.setItem(KEY, 10000)
    }

    return JSON.parse(balance)
}

function UpdateBalance(amount, operation) {
    console.log(amount, typeof (amount), operation)
    const balance = localStorage.getItem(KEY)
    if (!balance) return 0;
    let balacenCurrent = Number(JSON.parse(balance))
    console.log(balacenCurrent, typeof (balacenCurrent))
    if (operation == "decrement") {
        if (balacenCurrent >= Number(amount)) {
            balacenCurrent -= Number(amount)
            localStorage.setItem(KEY, JSON.stringify(balacenCurrent))
            return balacenCurrent
        }
    } else if (operation == "increment") {
        balacenCurrent += Number(amount)
        localStorage.setItem(KEY, JSON.stringify(balacenCurrent))
        return balacenCurrent
    }

    return "Saldo insuficiente";
}

function getBalance() {
    const balance = localStorage.getItem(KEY)
    if (balance == null) return 0;
    return JSON.parse(balance);
}
function findLargestCategoryMovements() {
    const movements = getMovements();
    if (movements.length === 0) return null;

    const total = movements.reduce((sum, m) => sum + Number(m.amount), 0);
    if (total === 0) return null;

    const totalsByCategory = movements.reduce((acc, m) => {
        acc[m.category] = (acc[m.category] || 0) + Number(m.amount);
        return acc;
    }, {});

    const [category, amount] = Object.entries(totalsByCategory).reduce(
        (max, current) => (current[1] > max[1] ? current : max)
    );

    const percentage = Number(((amount / total) * 100).toFixed(2));

    return { category, amount, percentage };
}

export { initBalance, UpdateBalance, getBalance, findLargestCategoryMovements }