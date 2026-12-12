export interface UseType{
         id: string,
        first_name: string,
        last_name: string,
        email: string,
        tel: string,
        role: string,
        communeId?: string,
        commune?: string | { id?: string },
        profil_picture: string,
        otpTpken: string,
        cree_le: string,
        mod_le:string
}