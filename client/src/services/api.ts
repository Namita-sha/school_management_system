import axios from "axios";
export const TOKEN_KEY='token';
const api = axios.create({
  baseURL:import.meta.env.VITE_API_URL,
});

api.interceptors.request.use((config) => { //intercepto a fxn that runs before the request is sent to the server -----"The token changes over time (login, logout, expiry), so the interceptor reads the current value fresh on each request."
    const token=localStorage.getItem(TOKEN_KEY);
    if(token){
        config.headers.Authorization=`Bearer ${token}`;//reads token and add authorization header to the request
    }
    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {    
        const isLoginCall = error.config.url.includes('/auth/login');
        if(error.response.status === 401 && !isLoginCall){
            localStorage.removeItem(TOKEN_KEY); //remove token and go to /
            window.location.href = '/';
        }
        return Promise.reject(error); //so the page that made call can still react
    }
);

export default api;