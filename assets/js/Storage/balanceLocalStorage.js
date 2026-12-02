const KEY = "BALANCE"

function initBalance(){
    const balance = localStorage.getItem(KEY)
    if(balance == null) {
        localStorage.setItem(KEY, 10000)
    }
    
    return JSON.parse(balance)
}

function UpdateBalance(amount, operation){
    console.log(amount, typeof(amount), operation)
    const balance = localStorage.getItem(KEY)
    if(!balance) return 0;
    let balacenCurrent = Number(JSON.parse(balance))
    console.log(balacenCurrent,typeof(balacenCurrent))
    if( operation == "decrement"){
        if (balacenCurrent >= Number(amount)){
            balacenCurrent -= Number(amount)
            localStorage.setItem(KEY, JSON.stringify(balacenCurrent))
            return balacenCurrent
        }
    }else if (operation == "increment"){
        balacenCurrent += Number(amount)
        localStorage.setItem(KEY, JSON.stringify(balacenCurrent))
        return balacenCurrent
    }

    return "Saldo insuficiente";
}

function getBalance(){
    const balance = localStorage.getItem(KEY)
    if(balance == null) return 0;
    return JSON.parse(balance);
}



export { initBalance, UpdateBalance, getBalance}