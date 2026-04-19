export const api = {
    getHello: async () => await fetch("/api/hello").then(res => res.json())
}