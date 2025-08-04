import axios from "axios";
import { validateEmail } from "./validateUtil";


export async function regionUtil(setUser, user, data, token){
    try {
        const response = await axios.post('http://getdata.local/api/region', data,{
            params: { db_name: user.db_name },
            headers: { "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            }
        });
        // console.log(response.data)
        setUser(response.data.user)
        return response.status;
    } catch (error) {
        if (error.response) {
            return error.response.status;
        } else if (error.request) {
            // A requisição foi feita, mas não houve resposta do servidor
            // console.log('Sem resposta do servidor');
            return null;
        } else {
            // Outro tipo de erro
            // console.log('Erro ao fazer requisição:', error.message);
            return null;
        }
    }
}

export async function addNewVisitor(name, email, setNotification, token, setRegion, index, userId){
    if(name.length===0){
        setNotification({
            frame:true,
            title:'Error validating Email!',
            message:'The name field is required.' 
        })
        return null;
    }
    if(email.length===0){
        setNotification({
            frame:true,
            title:'Error validating Email!',
            message:'The email field is required.' 
        })
        return null;
    }
    const checked = await validateEmail(email, setNotification, token, 'addNewVisitor')
    if(checked){
        setRegion((data) => ({
            ...data,
            invitedUser: data.invitedUser.map((item, i) => {
                if (i === index) {
                    return {
                        ...item,
                        saved: true
                    };
                }
                return item;
            }),
        }));
        setRegion((data) => ({
            ...data,
            invitedUser: [
                ...data.invitedUser,
                {  
                    userId: userId,
                    visitorName : '',
                    visitorEmail: '',
                    listOccurrence : false,
                    listRegion : false,
                    listIncident : false,
                    editOccurrence : false,
                    editRegion : false,
                    editIncident : false,
                    deleteOccurrence : false,
                    deleteRegion : false,
                    deleteIncident : false,
                    generateReport : false,
                    createEditLayout : false, 
                    saved: false,
                }
            ]
        }))
    }
}