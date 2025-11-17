// Utilidades para manejo de tokens JWT en localStorage

const saveAccessToken = (token) => {
    localStorage.setItem("token", token);
}

const getAccessToken = () => {
    const token = localStorage.getItem("token");
    if (!token || token === "undefined" || token === "null") {
        return null;
    }
    return token;
}

const removeAccessToken = () => {
    localStorage.removeItem("token");
}

const saveUser = (user) => {
    localStorage.setItem("user", JSON.stringify(user));
}

const getUser = () => {
    const user = localStorage.getItem("user");
    if (!user || user === "undefined" || user === "null") {
        return null;
    }
    try {
        return JSON.parse(user);
    } catch (error) {
        console.error('Error parsing user from localStorage:', error);
        localStorage.removeItem("user");
        return null;
    }
}

const removeUser = () => {
    localStorage.removeItem("user");
}

export {
    saveAccessToken,
    getAccessToken,
    removeAccessToken,
    saveUser,
    getUser,
    removeUser
}

