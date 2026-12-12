import type { RegisterType } from "../schemas/register.schema"

const RegisterApi = async (data: RegisterType): Promise<RegisterType> => {

    const res = await fetch('https://allo-marie.onrender.com/api/v1/auth', {
        method: "POST",
        body: JSON.stringify(data),
        credentials: "include",
        headers: {
            "Content-Type": "application/json"
        }
    })

    const ApiRegister = await res.json()

    if (!res.ok) {
        throw new Error(ApiRegister.message || "Impossible de créer votre compte.")
    }

    return ApiRegister

}

export default RegisterApi