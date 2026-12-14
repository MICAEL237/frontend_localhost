import { Navigate } from "react-router";
import LoginForm from "../../features/auth/components/LoginForm"
import { roleHomePath } from "../../features/auth/services/role.home";
import { userStore } from "../../stores/user.store";

const LoginPage = () =>{
    const user = userStore((state) => state.user);

    if (user) {
        return <Navigate to={roleHomePath(user.role)} replace />;
    }

    return(
        <LoginForm/>
    )
}

export default LoginPage