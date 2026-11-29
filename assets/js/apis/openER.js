const URL = 'https://open.er-api.com/v6/latest/PEN'
const KEY = "rates-PEN"

function readCache() {
    try {
        return JSON.parse(localStorage.getItem(KEY))
    } catch (error) {
        return null
    }
}

export async function getRates() {
    const cache = readCache()
    if (cache && Date.now() < cache.expira) return cache.rates

    try {
        const res = await fetch(URL)
        if (!res.ok) throw new Error(`Error: HTTP ${res.status}`);

        const data = await res.json();
        if (data.result !== "success") throw new Error("Error: API falla");

        localStorage.setItem(KEY, JSON.stringify({
            rates: data.rates,
            expira: data.time_next_update_unix * 1000
        }));

        return data.rates;

    } catch (error) {
        if (cache) return cache.rates;
        throw error;
    }
}

export function formatAmount(amountPEN, currency = "PEN", rates) {
    const convertir = currency !== "PEN" && rates?.[currency];
    const code = convertir ? currency : "PEN";
    const value = convertir ? amountPEN * rates[currency] : amountPEN;

    return new Intl.NumberFormat("es-PE", { style: "currency", currency: code }).format(value);
}
