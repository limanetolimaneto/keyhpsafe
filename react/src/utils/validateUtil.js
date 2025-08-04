import axios from "axios";

export async function emailVerify(data, token){
    try {
        const response = await axios.get('http://getdata.local/api/emailverify', {
            params: data,
            headers: { "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            }
        });
        console.log(response.status)
        return response.status;
    } catch (error) {
        if (error.response) {
            return error.response.status;
        } else if (error.request) {   // A requisição foi feita, mas não houve resposta do servidor|console.log('Sem resposta do servidor')
            return null;
        } else {                      // Outro tipo de erro|console.log('Erro ao fazer requisição:', error.message)
            return null;
        }
    }
}

export async function validateEmail(email, setNotification, token, functionName) {
    if(email.length==0){
        setNotification({
            frame:true,
            title:'Error validating Email!',
            message:'The email field is required.' 
        })
        return null;
    }
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
        setNotification({
            frame:true,
            title:'Error validating Email!',
            message:'Invalid email address.' 
        })
        return null;
    }
    try {
        const status =  await emailVerify({'email':email}, token)
        if(status===200 || status===201){
            if(functionName==='checkEmail'){
                setNotification({
                    frame:true,
                    title:'Email validated successfully!',
                    message:'Email valid and registered.'
                })
                return null;
            }else{
                return true;
            }
        }else{
            setNotification({
                frame:true,
                title:'Error validating Email!',
                message:'Unregistered email address.'
            })
            return null;
        }
    } catch (error) {
        if (error.response) {
            return error.response.status;
        } else if (error.request) {   // A requisição foi feita, mas não houve resposta do servidor|console.log('Sem resposta do servidor')
            return null;
        } else {                      // Outro tipo de erro|console.log('Erro ao fazer requisição:', error.message)
            return null;
        }
    }
}  

